// A porta da calculadora (pedido do Bronza, 27/12/2026): a página só abre a quem tem acesso no brztt.com.
// Quem chega sem o acesso vai a brztt.com/api/ferramentas-passe; quem pode volta com ?passe=<vence>.<assinatura>, de um minuto,
// que aqui vira o cookie de 12 horas. Vencido o cookie, a ida e volta se repete sozinha; quem perdeu o acesso lá deixa de entrar aqui.
// Quem entrou por aqui, com o código do e-mail (entrar.html, 29/12/2026), tem o cookie de convidado e renova em /api/entrada?passo=voltar.
// PIZZABRONZ_PASSE é o mesmo segredo nos dois projetos da Vercel e liga a porta: sem a variável, a página segue aberta a todos.
// Ficam livres os termos, a privacidade, os ícones e as funções (o config abaixo só pega a página da calculadora).
import { createHmac, timingSafeEqual } from 'node:crypto'

export const config = { runtime: 'nodejs', matcher: ['/', '/index', '/index.html'] }

const PEDE = 'https://brztt.com/api/ferramentas-passe'
const VOLTA = '/api/entrada?passo=voltar'
const COOKIE = 'pizzabronz_acesso'
const CONVIDADO = 'pizzabronz_convidado'
const DURA = 12 * 60 * 60
const FECHADA = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' }

const assina = (tipo, vence, segredo) => createHmac('sha256', segredo).update(`${tipo}\n${vence}`).digest('hex')
const iguais = (a, b) => { const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || '')); return x.length === y.length && x.length > 0 && timingSafeEqual(x, y) }

// valor: "<segundo em que vence>.<assinatura>". O teto barra um passe com vencimento longe.
function vale(tipo, valor, segredo, agora, teto) {
  const m = /^(\d{10})\.([0-9a-f]{64})$/.exec(valor || '')
  return Boolean(m) && Number(m[1]) > agora && Number(m[1]) <= agora + teto && iguais(m[2], assina(tipo, m[1], segredo))
}

export function decide({ endereco, cookie = '', chave = '' }, env, agoraMs) {
  if (env.PIZZABRONZ_PASSE === undefined) return { acao: 'passa' }
  const segredo = env.PIZZABRONZ_PASSE.trim(), agora = Math.floor(agoraMs / 1000)
  if (segredo.length < 32) return { acao: 'nega' }
  const url = new URL(endereco)
  if (vale('passe', url.searchParams.get('passe'), segredo, agora, 120)) {
    const vence = agora + DURA
    return { acao: 'entra', cookie: `${COOKIE}=${vence}.${assina('acesso', vence, segredo)}; Path=/; Max-Age=${DURA}; HttpOnly; Secure; SameSite=Lax` }
  }
  const cookies = cookie.split(/;\s*/)
  const guardado = cookies.find(c => c.startsWith(COOKIE + '='))
  if (guardado && vale('acesso', guardado.slice(COOKIE.length + 1), segredo, agora, DURA)) return { acao: 'passa', privada: true }
  // O Claude confere o site com a chave dele, a mesma de api/claude-entrar.mjs.
  if (String(env.CLAUDE_CHAVE || '').length >= 32 && iguais(chave, env.CLAUDE_CHAVE)) return { acao: 'passa', privada: true }
  // O cookie de convidado se confere lá, com o cadastro; o que não vale é apagado lá mesmo, e a volta não se repete.
  if (cookies.some(c => c.startsWith(CONVIDADO + '=') && c.length > CONVIDADO.length + 1)) return { acao: 'volta' }
  return { acao: 'pede' }
}

export default function middleware(request) {
  const cab = request.headers
  let d
  try {
    d = decide({ endereco: request.url, cookie: cab.get('cookie') || '', chave: cab.get('x-claude-chave') || '' }, process.env, Date.now())
  } catch (e) {
    console.error('[porta] falhou:', e && e.message)
    d = { acao: 'nega' }
  }
  if (d.acao === 'passa') return new Response(null, { headers: { 'x-middleware-next': '1', ...(d.privada ? { ...FECHADA, 'Referrer-Policy': 'strict-origin-when-cross-origin' } : {}) } })
  if (d.acao === 'entra') return new Response(null, { status: 302, headers: { ...FECHADA, Location: '/', 'Set-Cookie': d.cookie } })
  if (d.acao === 'volta') return new Response(null, { status: 302, headers: { ...FECHADA, Location: VOLTA } })
  if (d.acao === 'pede') return new Response(null, { status: 302, headers: { ...FECHADA, Location: PEDE } })
  return new Response(null, { status: 503, headers: FECHADA })
}
