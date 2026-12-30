// A entrada da calculadora: o que é deste site em torno de _entrada.mjs, a peça comum a todos os sites fechados.
//
// Quem entra é decidido num lugar só, o cadastro do brztt.com (brztt.acesso_convidados): vale quem tem convite da calculadora,
// a área Pizza ou o site inteiro, a mesma regra que abre a calculadora a quem chega de lá (site/api/_acesso-lib.js do
// brztt-site, permissaoDe). Por isso o banco passa por `bancoDaCalculadora`: a pergunta "esta pessoa está liberada?" vai ao
// cadastro. A linha em brztt.acesso_sites nasce no primeiro código, só para o código ter onde se prender e para guardar as datas
// de entrada; quem tira o acesso é o painel, no cadastro, e essa linha não abre nada sozinha.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { correioDe, criaBanco } from './_aviso-lib.mjs';
import { COOKIE_S, criaEntrada, normalizaEmail } from './_entrada.mjs';

// O mesmo nome das visitas e dos avisos.
export const SITE = 'pizzabronz.com';
export const CONVIDADO = 'pizzabronz_convidado';
export const ACESSO = 'pizzabronz_acesso';
const ACESSO_S = 12 * 60 * 60;

export function podeAbrir(linha) {
  if (!linha) return false;
  if (linha.calculadora_em && !linha.calculadora_revogado_em) return true;
  return !linha.revogado_em && Boolean(linha.todas || (linha.areas || []).includes('pizza'));
}

const CAMPOS = 'email,nome,apelido,nome_informado,areas,todas,revogado_em,calculadora_em,calculadora_revogado_em';

export function bancoDaCalculadora(rest) {
  if (!rest) return null;
  return async (metodo, caminho, opcoes = {}) => {
    if (caminho === 'acesso_sites' && metodo === 'GET') {
      const email = new URLSearchParams(opcoes.query).get('email').replace(/^eq\./, '');
      const linhas = await rest('GET', 'acesso_convidados', { query: `select=${CAMPOS}&email=eq.${encodeURIComponent(email)}` });
      const linha = Array.isArray(linhas) ? linhas[0] : null;
      return podeAbrir(linha) ? [{ email, acesso_convidados: linha }] : [];
    }
    if (caminho === 'acesso_site_codigos' && metodo === 'POST') {
      const { site, email } = opcoes.corpo;
      await rest('POST', 'acesso_sites', {
        query: 'on_conflict=site,email', prefer: 'resolution=ignore-duplicates,return=minimal', corpo: { site, email },
      });
    }
    return rest(metodo, caminho, opcoes);
  };
}

const segredoDe = (env) => {
  const s = String(env.PIZZABRONZ_PASSE || '').trim();
  return s.length >= 32 ? s : null;
};
const assina = (texto, segredo) => createHmac('sha256', segredo).update(texto).digest('hex');
const iguais = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Dois cookies. O de acesso, de 12 horas, é o que o middleware.js confere e não diz quem é. O do convidado, de 30 dias, guarda o
// e-mail assinado e só serve para renovar o de acesso, depois de nova pergunta ao cadastro.
const poe = (nome, valor, dura) => `${nome}=${valor}; Path=/; Max-Age=${dura}; HttpOnly; Secure; SameSite=Lax`;
export const TIRA_CONVIDADO = poe(CONVIDADO, '', 0);
export function cookieDeAcesso(segredo, t) {
  const vence = Math.floor(t / 1000) + ACESSO_S;
  return poe(ACESSO, `${vence}.${assina(`acesso\n${vence}`, segredo)}`, ACESSO_S);
}
export function cookieDoConvidado(email, segredo, t) {
  const vence = Math.floor(t / 1000) + COOKIE_S;
  const quem = Buffer.from(email).toString('base64url');
  return poe(CONVIDADO, `${quem}.${vence}.${assina(`convidado\n${quem}\n${vence}`, segredo)}`, COOKIE_S);
}
export function emailDoCookie(cabecalho, segredo, t) {
  const guardado = String(cabecalho || '').split(/;\s*/).find((c) => c.startsWith(CONVIDADO + '='));
  const m = /^([A-Za-z0-9_-]{4,400})\.(\d{10})\.([0-9a-f]{64})$/.exec(guardado ? guardado.slice(CONVIDADO.length + 1) : '');
  if (!m || Number(m[2]) <= t / 1000 || !iguais(m[3], assina(`convidado\n${m[1]}\n${m[2]}`, segredo))) return null;
  return normalizaEmail(Buffer.from(m[1], 'base64url').toString('utf8'));
}

const escapa = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** O código por e-mail: padrão comum, com o texto aprovado pelo Bronza para os outros sites. */
export function emailDoCodigo(codigo, nome) {
  const oi = nome ? `Olá, ${nome}.` : 'Olá.';
  const linhas = [
    'Digite este código na tela de entrada do Pizzabronz:',
    'O código vale por 10 minutos e funciona uma vez.',
    'Ninguém pede este código por telefone ou mensagem.',
    'Se não pediu este código, pode ignorar este e-mail.',
  ];
  const p = (s, cor = '#101a3a', baixo = 16) => `<p style="margin:0 0 ${baixo}px;font-size:16px;line-height:24px;color:${cor}">${s}</p>`;
  return {
    assunto: `${codigo} é o seu código do Pizzabronz`,
    texto: [oi, linhas[0], codigo, linhas[1], linhas[2], linhas[3]].join('\n\n'),
    html: `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#e3ebfb;font-family:'Helvetica Neue',Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e3ebfb"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:6px;overflow:hidden">
<tr><td bgcolor="#1f3fae" style="background:#1f3fae;padding:24px 32px;font-size:26px;line-height:32px;font-weight:800;letter-spacing:-0.02em;color:#ffffff">Pizzabronz</td></tr>
<tr><td style="padding:32px">${p(escapa(oi))}${p(linhas[0])}
<p style="margin:0 0 16px;font-size:36px;line-height:44px;font-weight:700;letter-spacing:0.12em;color:#101a3a;font-variant-numeric:tabular-nums">${codigo}</p>
${p(linhas[1])}${p(linhas[2], '#4a5578')}${p(linhas[3], '#4a5578', 0)}</td></tr>
</table></td></tr></table></body></html>`,
  };
}

/** A entrada ligada ao banco e ao e-mail deste site. `depois` é o que corre depois da resposta. */
export function criaEntradaPizzabronz({ env = process.env, fetchFn = (...a) => fetch(...a), depois, agora = Date.now } = {}) {
  const segredo = segredoDe(env);
  const casa = criaEntrada({
    site: SITE, segredo, rest: bancoDaCalculadora(criaBanco(env, fetchFn)),
    envia: correioDe(env, { nome: 'Pizzabronz' }, fetchFn), emailDoCodigo, depois, agora,
  });
  return { casa, segredo, agora };
}
