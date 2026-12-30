// Entrada por convite dos sites fechados (padrão comum, escolhido pelo Bronza em 29/12/2026: "E-mail com código em todos").
// O mesmo arquivo em cada site; o que é do site (nome, texto do e-mail, cookie) entra por `criaEntrada` e pela cola do site.
//
// Quem convida é o painel do brztt.com. Vale a linha de brztt.acesso_sites com o `site` certo e `revogado_em` vazio; nenhum
// acesso do brztt.com vale aqui, nem o contrário. Dois caminhos:
// - link do convite: vale 7 dias e serve uma vez. Abrir a página não o gasta (antivírus de e-mail abre antes da pessoa); o
//   clique gasta. O resumo não leva segredo, para o painel e o site chegarem ao mesmo: o link tem 32 bytes ao acaso.
// - código de seis números por e-mail: vale 10 minutos, serve uma vez, cai no sexto palpite. O banco só guarda o resumo.
//   O mesmo e-mail leva o botão Entrar (Bronza, 29/12/2026): um link calculado do código guardado (`linkDoCodigo`), sem linha
//   própria no banco. É um código só com duas formas de usar: usada uma, a outra cai junto.
// A resposta ao pedido de código é a mesma para e-mail convidado ou não, e o trabalho corre depois dela (`depois`), para nem
// o tempo de resposta dizer quem foi convidado.
// O registro leva só o evento e o código HTTP: nunca e-mail, código nem link.
import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto';

export const CODIGO_S = 10 * 60;
export const REENVIO_S = 60;
export const MAX_ERROS_CODIGO = 5;
export const COOKIE_S = 60 * 60 * 24 * 30;
const EMAIL_RE = /^[^@\s<>"',;]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const CODIGO_RE = /^\d{6}$/;
export const LINK_RE = /^[A-Za-z0-9_-]{43}$/;

// Trava de palpites, em janela de 15 minutos: 5 por endereço de rede; passadas 25 na porta inteira, quem já tentou espera; em
// 100, a porta para. Conta-se antes de conferir, e a tentativa barrada não conta.
export const JANELA_S = 15 * 60;
const MAX_POR_IP = 5;
const ALARME = 25;
const TETO = 100;

export function normalizaEmail(valor         )                {
  const e = String(valor || '').trim().toLowerCase();
  return e.length <= 254 && EMAIL_RE.test(e) ? e : null;
}

export function iguais(a        , b        )          {
  const A = Buffer.from(String(a));
  const B = Buffer.from(String(b));
  return A.length === B.length && timingSafeEqual(A, B);
}

export const resumoLink = (site        , link        ) =>
  createHash('sha256').update(`acesso-link:v1:${site}:${link}`).digest('hex');
export const resumoCodigo = (site        , email        , codigo        , segredo        ) =>
  createHmac('sha256', segredo).update(`acesso-codigo:v1:${site}:${email}:${codigo}`).digest('hex');
/** O link do botão Entrar do e-mail do código, com a forma do link do convite. Sai do resumo guardado e do segredo: quem lê o
 *  banco não o monta, e código novo dá link novo. */
export const linkDoCodigo = (site, email, resumo, segredo) =>
  createHmac('sha256', segredo).update(`acesso-codigo-link:v1:${site}:${email}:${resumo}`).digest('base64url');

/** O primeiro nome para a saudação: apelido, nome que a pessoa escreveu, nome do convite. */
export function comoChamar(linha     )         {
  const bruto = String(linha?.apelido || linha?.nome_informado || linha?.nome || '');
  const limpo = bruto.replace(/[\p{Cc}\p{Zl}\p{Zp}\u200E\u200F\u202A-\u202E\u2066-\u2069]/gu, ' ').trim();
  return Array.from(limpo.split(/\s+/)[0] || '').slice(0, 40).join('');
}

function ipDe(h         )         {
  const primeiro = (n        ) => String(h.get(n) || '').split(',')[0].trim();
  return primeiro('x-vercel-forwarded-for') || primeiro('x-real-ip') || primeiro('x-forwarded-for') || 'sem-ip';
}

// POST só do próprio endereço: Origin (ou, sem ele, Referer) com o mesmo host do pedido.
function mesmaOrigem(h         )          {
  const host = String(h.get('x-forwarded-host') || h.get('host') || '').toLowerCase();
  const origem = h.get('origin') || h.get('referer');
  if (!host || !origem) return false;
  try {
    return new URL(origem).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

/** Segundos de pausa, dado o que o endereço e a porta já tentaram; 0 = cabe mais uma. */
export function pausa(ip              , porta              , agora        )         {
  const viva = (c              ) => (c && c.ate > agora && c.n > 0 ? c : null);
  const falta = (c       ) => Math.ceil((c.ate - agora) / 1000);
  const i = viva(ip);
  const p = viva(porta);
  if (p && p.n >= TETO) return falta(p);
  if (i && i.n >= MAX_POR_IP) return falta(i);
  if (i && p && p.n >= ALARME) return Math.min(falta(i), falta(p));
  return 0;
}

const status = (e     ) => (e && e.status ? String(e.status) : 'sem-resposta');

// O contador mora no banco (brztt.cafe_tentativas, comum aos sites) e tem a memória da instância de reserva: a tentativa entra
// nos dois e vale a conta maior, então banco fora do ar não abre a porta aos palpites.
function criaContador(rest       , avisa                                       ) {
  const memoria = new Map               ();
  const vivas = (chaves          , t        ) => {
    const r                        = {};
    for (const c of chaves) {
      const m = memoria.get(c);
      if (m && m.ate > t) r[c] = { ...m };
      else memoria.delete(c);
    }
    return r;
  };
  const doBanco = async (consulta                    ) => {
    const r                        = {};
    try {
      for (const l of (await consulta()) || []) {
        const c = { n: l.n, ate: Date.parse(l.ate) };
        if (!Number.isInteger(c.n) || Number.isNaN(c.ate)) throw new Error('linha fora do formato');
        r[l.chave] = c;
      }
      return r;
    } catch (e) {
      avisa('contador-sem-banco', e);
      return {};
    }
  };
  const maior = (a                       , b                       , chaves          , t        ) => {
    const r                               = {};
    for (const c of chaves) r[c] = [a[c], b[c]].filter((x) => x && x.ate > t).sort((x, y) => y.n - x.n)[0] || null;
    return r;
  };
  return {
    async ler(chaves          , t        ) {
      const b = await doBanco(() =>
        rest('GET', 'cafe_tentativas', { query: `select=chave,n,ate&chave=in.(${chaves.map(encodeURIComponent).join(',')})` })
      );
      return maior(vivas(chaves, t), b, chaves, t);
    },
    async somar(chaves          , t        ) {
      if (memoria.size > 2000) for (const [k, v] of memoria) if (v.ate <= t) memoria.delete(k);
      for (const c of chaves) {
        const m = memoria.get(c);
        if (m && m.ate > t) m.n += 1;
        else memoria.set(c, { n: 1, ate: t + JANELA_S * 1000 });
      }
      const b = await doBanco(() =>
        rest('POST', 'rpc/cafe_tentativa', { corpo: { p_chaves: chaves, p_janela_s: JANELA_S }, prefer: 'return=representation' })
      );
      return maior(vivas(chaves, t), b, chaves, t);
    },
  };
}

export function criaEntrada({ site, segredo, rest, envia, emailDoCodigo, depois = (fn) => fn(), agora = Date.now }        ) {
  const avisa = (evento        , e          ) =>
    console[e ? 'error' : 'log'](`[entrada] ${evento}${e ? ' ' + status(e) : ''}`);
  const contador = rest ? criaContador(rest, avisa) : null;
  const daPessoa = (email        ) => `site=eq.${encodeURIComponent(site)}&email=eq.${encodeURIComponent(email)}`;
  const erro = (s        , bloqueado_por         )           => ({
    status: s,
    corpo: bloqueado_por ? { ok: false, bloqueado_por } : { ok: false },
  });
  const porta = `${site}-entrar`;

  async function trava(headers         , area               , t        ) {
    const ip = createHmac('sha256', segredo ).update(`ip:${ipDe(headers)}`).digest('hex').slice(0, 32);
    const doIp = `${site}-${area ? 'entrar' : 'pedir'}-ip-${ip}`;
    const chaves = area ? [doIp, area] : [doIp];
    const antes = await contador .ler(chaves, t);
    const jaEm = pausa(antes[doIp], area ? antes[area] : null, t);
    if (jaEm > 0) return { espera: jaEm, doIp, depois: antes };
    const conta = await contador .somar(chaves, t);
    // Em rajada, quem somou depois do limite também espera: vale a conta sem esta tentativa.
    const semEsta = (c              ) => (c ? { n: c.n - 1, ate: c.ate } : null);
    return { espera: pausa(semEsta(conta[doIp]), area ? semEsta(conta[area]) : null, t), doIp, depois: conta };
  }

  // Tentativa errada: 401, ou já a pausa, se foi a última que cabia.
  function recusa(evento        , v                                                        , t        )           {
    avisa(evento);
    const espera = pausa(v.depois[v.doIp], v.depois[porta], t);
    return espera > 0 ? erro(429, espera) : erro(401);
  }

  async function liberado(email        )                   {
    const linhas = await rest ('GET', 'acesso_sites', { query: `select=email&${daPessoa(email)}&revogado_em=is.null` });
    return Array.isArray(linhas) && linhas.length > 0;
  }

  // Grava a primeira e a última entrada (o painel mostra). Falha aqui não impede a entrada.
  async function marca(email        , t        ) {
    try {
      await rest ('POST', 'rpc/acesso_site_entrou', { corpo: { p_site: site, p_email: email, p_quando: new Date(t).toISOString() } });
    } catch (e) {
      avisa('entrada-sem-data', e);
    }
  }

  const memoria = new Map                                        ();

  return {
    /** Pede o código: { email }. 200 sempre que o pedido é válido, convidado ou não. */
    async pedir({ headers, corpo }        )                    {
      if (!rest || !segredo || !envia) return erro(503);
      if (!mesmaOrigem(headers)) return erro(403);
      const email = normalizaEmail((corpo       )?.email);
      if (!email) return erro(400);
      const t = agora();
      const v = await trava(headers, null, t);
      if (v.espera > 0) return erro(429, v.espera);
      await depois(async () => {
        try {
          const linhas = await rest('GET', 'acesso_sites', {
            query: `select=email,acesso_convidados(nome,apelido,nome_informado)&${daPessoa(email)}&revogado_em=is.null`,
          });
          const linha = Array.isArray(linhas) ? linhas[0] : null;
          if (!linha) return avisa('pedido-sem-convite');
          const vivos = await rest('GET', 'acesso_site_codigos', { query: `select=criado_em&${daPessoa(email)}` });
          const ultimo = Date.parse(vivos?.[0]?.criado_em ?? '');
          if (!Number.isNaN(ultimo) && t - ultimo < REENVIO_S * 1000) return;
          const codigo = String(randomInt(0, 1000000)).padStart(6, '0');
          const resumo = resumoCodigo(site, email, codigo, segredo);
          await rest('POST', 'acesso_site_codigos', {
            query: 'on_conflict=site,email',
            prefer: 'resolution=merge-duplicates,return=minimal',
            corpo: {
              site, email, resumo, tentativas: 0,
              criado_em: new Date(t).toISOString(), expira_em: new Date(t + CODIGO_S * 1000).toISOString(),
            },
          });
          await envia({ para: email, ...emailDoCodigo(codigo, comoChamar(linha.acesso_convidados), linkDoCodigo(site, email, resumo, segredo)) });
          avisa('codigo-enviado');
        } catch (e) {
          avisa('falha-ao-pedir', e);
        }
      });
      return { status: 200, corpo: { ok: true } };
    },

    /** Entra com o código do e-mail ({ email, codigo }) ou com o link do convite ou do e-mail do código ({ link }). No 200 vem o e-mail. */
    async entrar({ headers, corpo }        )                    {
      if (!rest || !segredo) return erro(503);
      if (!mesmaOrigem(headers)) return erro(403);
      const c = (corpo && typeof corpo === 'object' ? corpo : {})                           ;
      const link = typeof c.link === 'string' && LINK_RE.test(c.link) ? c.link : null;
      const codigo = typeof c.codigo === 'string' && CODIGO_RE.test(c.codigo) ? c.codigo : null;
      const dado = normalizaEmail(c.email);
      if (!link && !(codigo && dado)) return erro(400);
      const t = agora();
      const v = await trava(headers, porta, t);
      if (v.espera > 0) return erro(429, v.espera);
      let email                = null;
      try {
        email = link ? await gastaLink(link, t) : (await confere(dado , codigo , t)) ? dado : null;
        // O acesso pode ter sido tirado depois do envio do código ou do link.
        if (email && !(await liberado(email))) email = null;
      } catch (e) {
        avisa('banco-fora', e);
        return erro(503);
      }
      if (!email) return recusa(link ? 'link-recusado' : 'codigo-recusado', v, t);
      await marca(email, t);
      memoria.delete(email);
      avisa(link ? 'entrada-link' : 'entrada-codigo');
      return { status: 200, corpo: { ok: true }, email };
    },

    /** Confere a chave de acesso fixa (a do administrador), com a mesma trava. `certa` só vale com seis números. */
    async chave({ headers, corpo }        , certa                    )                    {
      if (!rest || !segredo || !CODIGO_RE.test(certa || '')) return erro(503);
      if (!mesmaOrigem(headers)) return erro(403);
      const dada = (corpo       )?.chave;
      if (typeof dada !== 'string' || !CODIGO_RE.test(dada)) return erro(400);
      const t = agora();
      const v = await trava(headers, porta, t);
      if (v.espera > 0) return erro(429, v.espera);
      if (!iguais(dada, certa )) return recusa('chave-recusada', v, t);
      avisa('entrada-chave');
      return { status: 200, corpo: { ok: true } };
    },

    /** Se a pessoa segue liberada, com memória de um minuto por instância: tirar o acesso no painel vale em até um minuto.
     *  Banco fora do ar: vale o que se sabia há até dez minutos; sem isso, lança. */
    async vale(email        )                   {
      if (!rest) throw new Error('entrada sem banco');
      const t = agora();
      const g = memoria.get(email);
      if (g && g.ate > t) return g.vale;
      try {
        const vale = await liberado(email);
        if (memoria.size > 500) memoria.clear();
        memoria.set(email, { vale, ate: t + 60 * 1000 });
        return vale;
      } catch (e) {
        avisa('banco-fora', e);
        if (g && g.ate + 10 * 60 * 1000 > t) return g.vale;
        throw e;
      }
    },
  };

  // Cada tentativa soma no código antes da conferência, numa operação só: em rajada, só as primeiras chegam a comparar.
  async function confere(email        , codigo        , t        )                   {
    const n = await rest ('POST', 'rpc/acesso_site_codigo_erro', { corpo: { p_site: site, p_email: email }, prefer: 'return=representation' });
    if (!Number.isInteger(n) || n > MAX_ERROS_CODIGO) return false;
    const linhas = await rest ('GET', 'acesso_site_codigos', { query: `select=resumo,expira_em&${daPessoa(email)}` });
    const linha = Array.isArray(linhas) ? linhas[0] : null;
    if (!linha || !(Date.parse(linha.expira_em) > t)) return false;
    const resumo = resumoCodigo(site, email, codigo, segredo );
    if (!iguais(linha.resumo, resumo)) return false;
    // Apagar pelo resumo e ler o que saiu: de dois envios ao mesmo tempo, só um acha o código.
    const fora = await rest ('DELETE', 'acesso_site_codigos', {
      query: `${daPessoa(email)}&resumo=eq.${resumo}&select=email`, prefer: 'return=representation',
    });
    return Array.isArray(fora) && fora.length > 0;
  }

  async function gastaLink(link        , t        )                         {
    const fora = await rest ('DELETE', 'acesso_site_links', {
      query: `site=eq.${encodeURIComponent(site)}&resumo=eq.${resumoLink(site, link)}&select=email,expira_em`,
      prefer: 'return=representation',
    });
    const linha = Array.isArray(fora) ? fora[0] : null;
    if (!linha) return gastaLinkDoCodigo(link, t);
    return Date.parse(linha.expira_em) > t ? normalizaEmail(linha.email) : null;
  }

  // Acha o código vivo que dá este link e o apaga. Apagar pelo resumo e ler o que saiu: do toque no botão e do código digitado
  // ao mesmo tempo, só um vale. A tabela tem no máximo uma linha por convidado.
  async function gastaLinkDoCodigo(link, t) {
    const linhas = await rest('GET', 'acesso_site_codigos', { query: `select=email,resumo,expira_em&site=eq.${encodeURIComponent(site)}` });
    const linha = (Array.isArray(linhas) ? linhas : []).find(
      (l) => Date.parse(l.expira_em) > t && iguais(linkDoCodigo(site, l.email, l.resumo, segredo), link)
    );
    if (!linha) return null;
    const fora = await rest('DELETE', 'acesso_site_codigos', {
      query: `${daPessoa(linha.email)}&resumo=eq.${linha.resumo}&select=email`, prefer: 'return=representation',
    });
    return Array.isArray(fora) && fora[0] ? normalizaEmail(fora[0].email) : null;
  }
}
