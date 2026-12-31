// Testes da porta da calculadora (middleware.js). Segredos daqui são de mentira. Uso: node --test scripts/porta-teste.mjs
import test from 'node:test'
import assert from 'node:assert'
import { createHmac } from 'node:crypto'
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// O repositório não tem package.json: a cópia .mjs deixa o Node ler o módulo do mesmo jeito em qualquer versão.
const copia = join(mkdtempSync(join(tmpdir(), 'porta-')), 'middleware.mjs')
writeFileSync(copia, readFileSync(new URL('../middleware.js', import.meta.url)))
const { decide, default: middleware, config } = await import(pathToFileURL(copia))

const S = 'x'.repeat(40), AGORA = 1798372800000, s = AGORA / 1000
const env = { PIZZABRONZ_PASSE: S, CLAUDE_CHAVE: 'c'.repeat(40) }
const assina = (tipo, vence, segredo = S) => `${vence}.${createHmac('sha256', segredo).update(`${tipo}\n${vence}`).digest('hex')}`
const ve = (busca = '', mais = {}, e = env, quando = AGORA) => decide({ endereco: 'https://pizzabronz.brztt.com/' + busca, ...mais }, e, quando)

test('sem a variável a página segue aberta; variável vazia ou curta nega', () => {
  assert.equal(ve('', {}, {}).acao, 'passa')
  assert.equal(ve('', {}, { PIZZABRONZ_PASSE: '' }).acao, 'nega')
  assert.equal(ve('', {}, { PIZZABRONZ_PASSE: 'curto' }).acao, 'nega')
})
test('sem acesso vai pedir o passe; o passe certo vira cookie, que abre por 12 horas', () => {
  assert.equal(ve().acao, 'pede')
  const d = ve('?passe=' + assina('passe', s + 60))
  assert.equal(d.acao, 'entra')
  assert.match(d.cookie, /HttpOnly; Secure; SameSite=Lax/)
  const cookie = 'a=1; ' + d.cookie.split(';')[0]
  assert.equal(ve('', { cookie }).acao, 'passa')
  assert.equal(ve('', { cookie }, env, AGORA + 12 * 3600e3 + 1000).acao, 'pede')
})
test('passe vencido, de outro segredo, de prazo longo ou do tipo errado não entra', () => {
  for (const p of [assina('passe', s - 1), assina('passe', s + 60, 'y'.repeat(40)), assina('passe', s + 9999), assina('acesso', s + 60), '', 'x']) assert.equal(ve('?passe=' + p).acao, 'pede', p)
  assert.equal(ve('', { cookie: 'pizzabronz_acesso=' + assina('passe', s + 60) }).acao, 'pede')
})
test('a chave do Claude abre; outra, não', () => {
  assert.equal(ve('', { chave: env.CLAUDE_CHAVE }).acao, 'passa')
  assert.equal(ve('', { chave: 'd'.repeat(40) }).acao, 'pede')
})
test('quem entrou com o código do e-mail renova o acesso por aqui, sem ir ao brztt.com', () => {
  assert.equal(ve('', { cookie: 'pizzabronz_convidado=algo' }).acao, 'volta')
  assert.equal(ve('', { cookie: 'pizzabronz_convidado=' }).acao, 'pede')
  assert.equal(ve('', { cookie: `pizzabronz_convidado=algo; pizzabronz_acesso=${assina('acesso', s + 60)}` }).acao, 'passa')
})
test('a resposta: ida ao brztt.com e só a página da calculadora na porta', () => {
  process.env.PIZZABRONZ_PASSE = S
  const r = middleware(new Request('https://pizzabronz.brztt.com/'))
  delete process.env.PIZZABRONZ_PASSE
  assert.equal(r.status, 302)
  assert.equal(r.headers.get('location'), 'https://brztt.com/api/ferramentas-passe')
  assert.equal(r.headers.get('cache-control'), 'private, no-store')
  assert.deepEqual(config.matcher, ['/', '/index', '/index.html'])
})
