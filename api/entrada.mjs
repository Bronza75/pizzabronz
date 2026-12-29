// Entrada do Pizzabronz (padrão comum dos sites fechados, 29/12/2026; tela em entrar.html).
// POST ?passo=pedir ({ email }) manda o código; ?passo=entrar ({ email, codigo }) abre a calculadora por 30 dias.
// GET ?passo=voltar renova o acesso de 12 horas de quem já entrou, perguntando de novo ao cadastro; quem o perdeu vai a /entrar.
// As regras (travas, prazos, resposta igual para e-mail convidado ou não) moram em _entrada.mjs; o que é deste site, em
// _entrada-pizzabronz.mjs. Teste: node --test scripts/entrada-teste.mjs
import { TIRA_CONVIDADO, cookieDeAcesso, cookieDoConvidado, criaEntradaPizzabronz, emailDoCookie } from './_entrada-pizzabronz.mjs';

// O envio do código corre depois da resposta: na Vercel, pelo waitUntil do pedido; fora dela, antes de responder.
const depois = (fn) => {
  const contexto = globalThis[Symbol.for('@vercel/request-context')]?.get?.();
  const p = fn();
  return contexto?.waitUntil ? contexto.waitUntil(p) : p;
};

export function criaFuncao(opcoes = {}) {
  let ligada = null;
  return async function entrada(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    ligada ??= criaEntradaPizzabronz({ depois, ...opcoes });
    const { casa, segredo, agora } = ligada;
    const passo = new URL(req.url, 'https://pizzabronz.brztt.com').searchParams.get('passo');

    if (passo === 'voltar') {
      if (req.method !== 'GET') return res.status(405).end();
      const email = segredo && emailDoCookie(req.headers.cookie, segredo, agora());
      let vale = false;
      try {
        vale = Boolean(email) && (await casa.vale(email));
      } catch {
        res.setHeader('Location', '/entrar?erro=1');
        return res.status(302).end();
      }
      res.setHeader('Set-Cookie', vale ? cookieDeAcesso(segredo, agora()) : TIRA_CONVIDADO);
      res.setHeader('Location', vale ? '/' : '/entrar');
      return res.status(302).end();
    }

    if (passo !== 'pedir' && passo !== 'entrar') return res.status(404).end();
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).end();
    }
    let corpo = req.body;
    if (typeof corpo === 'string') {
      try { corpo = JSON.parse(corpo); } catch { corpo = null; }
    }
    const r = await casa[passo]({ headers: new Headers(Object.entries(req.headers).map(([k, v]) => [k, String(v)])), corpo });
    if (r.status === 200 && r.email) {
      res.setHeader('Set-Cookie', [cookieDeAcesso(segredo, agora()), cookieDoConvidado(r.email, segredo, agora())]);
    }
    return res.status(r.status).json(r.corpo);
  };
}

export default criaFuncao();
