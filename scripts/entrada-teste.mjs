// Testes da entrada por e-mail com código (api/entrada.mjs), com o banco e o correio de mentira. Segredos daqui são de mentira.
// Uso: node --test scripts/entrada-teste.mjs
// Com --servir, abre a tela em http://127.0.0.1:4173/entrar com os mesmos bancos de mentira e escreve o código no terminal.
import test from 'node:test'
import assert from 'node:assert'
import { criaFuncao } from '../api/entrada.mjs'
import { podeAbrir } from '../api/_entrada-pizzabronz.mjs'

const ENV = {
  PIZZABRONZ_PASSE: 'x'.repeat(40), SUPABASE_URL: 'https://banco.test', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_x',
  BREVO_API_KEY: 'b', BREVO_REMETENTE: 'convites@exemplo.test',
}

// Só o que a entrada usa do banco: filtros por igualdade, gravação por chave e as três funções.
export function casa(convidados, opcoes = {}) {
  const c = {
    t: Date.parse('2026-12-29T22:00:00Z'), fora: false, cartas: [], entrou: [],
    convidados, sites: new Map(), codigos: new Map(), tentativas: new Map(),
  }
  const chave = (l) => `${l.site} ${l.email}`
  async function busca(url, { method, body }) {
    const u = new URL(url), corpo = body ? JSON.parse(body) : null
    const diz = (dado, status = 200) => new Response(dado === null ? '' : JSON.stringify(dado), { status })
    if (u.host === 'api.brevo.com') { c.cartas.push(corpo); return diz({}) }
    if (c.fora) return diz({}, 500)
    const igual = (campo) => (u.searchParams.get(campo) || '').replace(/^eq\./, '')
    const linha = () => chave({ site: igual('site'), email: igual('email') })
    switch (`${method} ${u.pathname.replace('/rest/v1/', '')}`) {
      case 'GET acesso_convidados': return diz(convidados.filter((l) => l.email === igual('email')))
      case 'POST acesso_sites': { if (!c.sites.has(chave(corpo))) c.sites.set(chave(corpo), corpo); return diz(null) }
      case 'POST acesso_site_codigos': {
        // A chave estrangeira do banco de verdade: código só para quem tem linha em acesso_sites.
        if (!c.sites.has(chave(corpo))) return diz({}, 409)
        c.codigos.set(chave(corpo), corpo); return diz(null)
      }
      // O código digitado se procura pelo e-mail; o botão do e-mail do código, entre todos os do site.
      case 'GET acesso_site_codigos': return diz(u.searchParams.has('email') ? [c.codigos.get(linha())].filter(Boolean)
        : [...c.codigos.values()].filter((l) => l.site === igual('site')))
      case 'DELETE acesso_site_links': return diz([])
      case 'DELETE acesso_site_codigos': {
        const l = c.codigos.get(linha())
        if (!l || l.resumo !== igual('resumo')) return diz([])
        c.codigos.delete(linha()); return diz([l])
      }
      case 'POST rpc/acesso_site_codigo_erro': {
        const l = c.codigos.get(chave({ site: corpo.p_site, email: corpo.p_email }))
        return diz(l ? ++l.tentativas : null)
      }
      case 'POST rpc/acesso_site_entrou': { c.entrou.push(corpo); return diz(null) }
      case 'GET cafe_tentativas': {
        const pedidas = u.searchParams.get('chave').slice(4, -1).split(',')
        return diz(pedidas.map((k) => c.tentativas.get(k)).filter(Boolean))
      }
      case 'POST rpc/cafe_tentativa': return diz(corpo.p_chaves.map((k) => {
        const l = c.tentativas.get(k)
        const viva = l && Date.parse(l.ate) > c.t
        c.tentativas.set(k, { chave: k, n: viva ? l.n + 1 : 1, ate: viva ? l.ate : new Date(c.t + corpo.p_janela_s * 1000).toISOString() })
        return c.tentativas.get(k)
      }))
    }
    throw new Error(`pedido fora do previsto: ${method} ${u.pathname}`)
  }
  c.funcao = criaFuncao({ env: ENV, fetchFn: busca, agora: opcoes.agora || (() => c.t) })
  c.chama = async (passo, corpo, { metodo = passo === 'voltar' ? 'GET' : 'POST', cookie = '', origem = 'https://pizzabronz.brztt.com' } = {}) => {
    const r = { status: 0, corpo: null, cab: {} }
    const res = {
      setHeader: (k, v) => { r.cab[k.toLowerCase()] = v }, status: (n) => { r.status = n; return res },
      json: (d) => { r.corpo = d; return res }, end: () => res,
    }
    await c.funcao({ method: metodo, url: `/api/entrada?passo=${passo}`, body: corpo, headers: { host: 'pizzabronz.brztt.com', origin: origem, cookie, 'x-real-ip': '203.0.113.9' } }, res)
    return r
  }
  c.codigo = () => /\b\d{6}\b/.exec(c.cartas.at(-1).textContent)[0]
  return c
}

const CONVIDADA = { email: 'convidada@exemplo.test', apelido: 'Ana', areas: [], todas: false, calculadora_em: '2026-12-28T00:00:00Z' }
const nova = () => casa([{ ...CONVIDADA }])
const cookies = (r) => [].concat(r.cab['set-cookie'] || []).map((x) => x.split(';')[0]).join('; ')

if (process.argv.includes('--servir')) {
  const { createServer } = await import('node:http')
  const { readFileSync } = await import('node:fs')
  const c = casa([{ ...CONVIDADA }], { agora: Date.now })
  const antes = c.cartas.push.bind(c.cartas)
  c.cartas.push = (x) => { console.log('código:', x.subject); return antes(x) }
  createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x')
    if (u.pathname === '/api/entrada') {
      let b = ''
      for await (const p of req) b += p
      req.body = b
      res.status = (n) => { res.statusCode = n; return res }
      res.json = (d) => res.end(JSON.stringify(d))
      return c.funcao(req, res)
    }
    const nome = { '/entrar': 'entrar.html', '/termos': 'termos.html', '/privacidade': 'privacidade.html', '/favicon.svg': 'favicon.svg' }[u.pathname]
    if (!nome) { res.end('calculadora'); return }
    res.setHeader('Content-Type', nome.endsWith('svg') ? 'image/svg+xml' : 'text/html; charset=utf-8')
    res.end(readFileSync(new URL('../' + nome, import.meta.url)))
  }).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173/entrar (convidada@exemplo.test)'))
} else {
  test('quem abre a calculadora: convite dela, área Pizza ou o site inteiro, como no brztt.com', () => {
    const l = { areas: [], todas: false }
    assert.equal(podeAbrir(null), false)
    assert.equal(podeAbrir(l), false)
    assert.equal(podeAbrir({ ...l, calculadora_em: 'x' }), true)
    assert.equal(podeAbrir({ ...l, calculadora_em: 'x', calculadora_revogado_em: 'y' }), false)
    assert.equal(podeAbrir({ ...l, areas: ['pizza'] }), true)
    assert.equal(podeAbrir({ ...l, areas: ['cafe'] }), false)
    assert.equal(podeAbrir({ ...l, todas: true }), true)
    assert.equal(podeAbrir({ ...l, todas: true, revogado_em: 'y' }), false)
    // Tirar o site não tira a calculadora, que é convite à parte.
    assert.equal(podeAbrir({ ...l, calculadora_em: 'x', revogado_em: 'y' }), true)
  })

  test('a convidada recebe o código, entra uma vez com ele e volta sem outro', async () => {
    const c = nova()
    assert.equal((await c.chama('pedir', { email: ' Convidada@Exemplo.test ' })).status, 200)
    assert.equal(c.cartas.length, 1)
    assert.match(c.cartas[0].subject, /^\d{6} é o seu código do Pizzabronz$/)
    assert.match(c.cartas[0].textContent, /^Olá, Ana\./)
    const codigo = c.codigo()
    const r = await c.chama('entrar', { email: 'convidada@exemplo.test', codigo })
    assert.equal(r.status, 200)
    assert.equal(r.cab['set-cookie'].length, 2)
    for (const x of r.cab['set-cookie']) assert.match(x, /HttpOnly; Secure; SameSite=Lax/)
    assert.equal(c.entrou.length, 1)
    assert.equal((await c.chama('entrar', { email: 'convidada@exemplo.test', codigo })).status, 401)
    const volta = await c.chama('voltar', null, { cookie: cookies(r) })
    assert.equal(volta.cab.location, '/')
    assert.match(volta.cab['set-cookie'], /^pizzabronz_acesso=\d{10}\./)
  })

  test('o e-mail do código: nome escapado, seis números seguidos e o desenho comum dos sites', async () => {
    const { emailDoCodigo } = await import('../api/_entrada-pizzabronz.mjs')
    const m = emailDoCodigo('012345', '<b>Ana', 'L'.repeat(43))
    assert.match(m.html, /Olá, &lt;b&gt;Ana\./)
    assert.match(m.html.replace(/<[^>]+>/g, ''), /012345/)
    assert.match(m.html, /https:\/\/brztt\.com\/img\/convite\/pizza\.png/)
    assert.match(m.texto, /^Olá, <b>Ana\.\n\nToque para entrar no Pizzabronz:\n\nhttps:\/\/pizzabronz\.brztt\.com\/entrar\?t=L{43}\n/)
  })

  test('o botão do e-mail do código entra uma vez, e o código cai junto', async () => {
    const c = nova()
    await c.chama('pedir', { email: 'convidada@exemplo.test' })
    const codigo = c.codigo()
    const link = /entrar\?t=([A-Za-z0-9_-]{43})/.exec(JSON.stringify(c.cartas.at(-1)))[1]
    const r = await c.chama('entrar', { link })
    assert.equal(r.status, 200)
    assert.equal(r.cab['set-cookie'].length, 2)
    assert.equal((await c.chama('entrar', { link })).status, 401)
    assert.equal((await c.chama('entrar', { email: 'convidada@exemplo.test', codigo })).status, 401)
  })

  test('e-mail sem convite tem a mesma resposta, sem código nem linha gravada', async () => {
    const c = nova()
    const a = await c.chama('pedir', { email: 'convidada@exemplo.test' })
    const b = await c.chama('pedir', { email: 'estranho@exemplo.test' })
    assert.deepEqual([b.status, b.corpo], [a.status, a.corpo])
    assert.equal(c.cartas.length, 1)
    assert.equal(c.sites.size, 1)
  })

  test('acesso tirado no painel: o código já enviado não entra, e a volta leva à entrada', async () => {
    const c = nova()
    await c.chama('pedir', { email: 'convidada@exemplo.test' })
    const r = await c.chama('entrar', { email: 'convidada@exemplo.test', codigo: c.codigo() })
    c.t += 61e3
    await c.chama('pedir', { email: 'convidada@exemplo.test' })
    const codigo = c.codigo()
    c.convidados[0].calculadora_revogado_em = 'x'
    assert.equal((await c.chama('entrar', { email: 'convidada@exemplo.test', codigo })).status, 401)
    c.t += 61e3
    const volta = await c.chama('voltar', null, { cookie: cookies(r) })
    assert.equal(volta.cab.location, '/entrar')
    assert.match(volta.cab['set-cookie'], /^pizzabronz_convidado=; .*Max-Age=0/)
  })

  test('cookie mexido ou vencido não volta; banco fora do ar leva à entrada, com o aviso, sem apagar o cookie', async () => {
    const c = nova()
    await c.chama('pedir', { email: 'convidada@exemplo.test' })
    const cookie = cookies(await c.chama('entrar', { email: 'convidada@exemplo.test', codigo: c.codigo() }))
    const outro = cookie.replace(/convidado=[^.]+/, 'convidado=' + Buffer.from('estranho@exemplo.test').toString('base64url'))
    assert.equal((await c.chama('voltar', null, { cookie: outro })).cab.location, '/entrar')
    c.fora = true
    const r = await c.chama('voltar', null, { cookie })
    assert.equal(r.cab.location, '/entrar?erro=1')
    assert.equal(r.cab['set-cookie'], undefined)
    c.fora = false
    c.t += 31 * 86400e3
    assert.equal((await c.chama('voltar', null, { cookie })).cab.location, '/entrar')
  })

  test('cinco erros trazem a pausa; pedido de outro site, método errado e passo desconhecido não passam', async () => {
    const c = nova()
    await c.chama('pedir', { email: 'convidada@exemplo.test' })
    const certo = c.codigo(), errado = certo === '000000' ? '111111' : '000000'
    const r = []
    for (let i = 0; i < 5; i++) r.push((await c.chama('entrar', { email: 'convidada@exemplo.test', codigo: errado })).status)
    assert.deepEqual(r, [401, 401, 401, 401, 429])
    const depois = await c.chama('entrar', { email: 'convidada@exemplo.test', codigo: certo })
    assert.equal(depois.status, 429)
    assert.ok(depois.corpo.bloqueado_por > 0)
    assert.equal((await c.chama('pedir', { email: 'convidada@exemplo.test' }, { origem: 'https://outro.test' })).status, 403)
    assert.equal((await c.chama('pedir', null, { metodo: 'GET' })).status, 405)
    assert.equal((await c.chama('chave', {})).status, 404)
  })
}
