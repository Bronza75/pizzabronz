// Teste do aviso (padrão comum dos sites): node --test <este arquivo>
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { recebeAviso, validaAviso, emailDoAviso, LIMITE_DIA } from '../api/_aviso-lib.mjs'

const H = { host: 'exemplo.com', origin: 'https://exemplo.com', 'user-agent': 'Mozilla/5.0 teste', 'sec-fetch-site': 'same-origin' }
const base = { site: 'exemplo.com', marca: 'Exemplo', para: 'bronza@exemplo.com', env: {} }
function bancoFalso(n = 1) {
  const chamadas = []
  const b = async (m, c, o) => { chamadas.push([m, c, o]); if (c === 'rpc/cafe_tentativa') return [{ n }]; if (c === 'avisos' && m === 'POST') return [{ id: 'abc' }]; return null }
  b.chamadas = chamadas; b.chave = 'k'
  return b
}

test('grava, manda e-mail e marca email_enviado', async () => {
  const banco = bancoFalso(), enviados = []
  const r = await recebeAviso({ ...base, headers: H, corpo: { texto: 'quebrou', tela: 'Início', print: 'QUJD' }, banco, envia: async m => enviados.push(m) })
  assert.equal(r.status, 200)
  assert.deepEqual(r.corpo, { ok: true, id: 'abc', gravado: true, email: true })
  const ins = banco.chamadas.find(c => c[1] === 'avisos' && c[0] === 'POST')[2].corpo
  assert.equal(ins.site, 'exemplo.com'); assert.equal(ins.com_print, true); assert.equal(ins.print, undefined)
  assert.equal(enviados[0].anexos.length, 1)
  assert.ok(banco.chamadas.some(c => c[0] === 'PATCH'))
})
test('outra origem: 403', async () => {
  const r = await recebeAviso({ ...base, headers: { ...H, origin: 'https://outro.com' }, corpo: { texto: 'x' }, banco: bancoFalso(), envia: null })
  assert.equal(r.status, 403)
})
test('campo escondido preenchido: finge que chegou e não grava', async () => {
  const banco = bancoFalso()
  const r = await recebeAviso({ ...base, headers: H, corpo: { texto: 'x', sitio: 'http://spam' }, banco, envia: null })
  assert.equal(r.status, 200); assert.equal(banco.chamadas.length, 0)
})
test('texto vazio: 400 com a frase', async () => {
  const r = await recebeAviso({ ...base, headers: H, corpo: { texto: '  ' }, banco: bancoFalso(), envia: null })
  assert.equal(r.status, 400); assert.match(r.corpo.erro, /Escreva/)
})
test('passou do limite do dia: 429', async () => {
  const r = await recebeAviso({ ...base, headers: H, corpo: { texto: 'x' }, banco: bancoFalso(LIMITE_DIA + 1), envia: null })
  assert.equal(r.status, 429)
})
test('sem banco e sem e-mail: 502', async () => {
  const r = await recebeAviso({ ...base, headers: H, corpo: { texto: 'x' }, banco: null, envia: null })
  assert.equal(r.status, 502)
})
test('só o e-mail basta', async () => {
  const r = await recebeAviso({ ...base, headers: H, corpo: { texto: 'x' }, banco: null, envia: async () => {} })
  assert.equal(r.status, 200); assert.equal(r.corpo.gravado, false)
})
test('endereço com convite perde o que vem depois do ?', () => {
  assert.equal(validaAviso({ texto: 'x', endereco: '/convite?t=abc' }).endereco, '/convite')
  assert.equal(validaAviso({ texto: 'x', endereco: '/mapa?f=12' }).endereco, '/mapa?f=12')
})
test('e-mail diz o site e escapa o texto', () => {
  const m = emailDoAviso('Juntada', null, validaAviso({ texto: '<b>oi</b>', tela: 'OCR' }))
  assert.match(m.assunto, /Aviso no Juntada: OCR/)
  assert.ok(!m.html.includes('<b>oi</b>'))
})
