// Registro de visitas da casa, lado do Pizzabronz. Cada abertura da página vira uma linha em brztt.visitas, a mesma
// tabela do brztt.com e do sospeso, com site = pizzabronz.com. O painel é um só e mora em brztt.com/visitas.
// O endereço do site é pizzabronz.brztt.com; pizzabronz.com redireciona para ele (vercel.json). O nome gravado continua
// pizzabronz.com para os dois, e nenhum dos dois conta como "de onde a pessoa veio".
// Quem avisa é o visita.js da raiz, por POST, do próprio endereço.
// Grava-se a página, o site de onde a pessoa veio, o país, o tipo de aparelho e as marcas de campanha do link.
// Não se grava o endereço de rede nem quem a pessoa é: "visitante" é um resumo que muda todo dia (dia, site, endereço
// de rede, navegador e o segredo deste site) e não se desfaz de volta. Nada da área pessoal entra aqui.
// Fica fora da conta: robô, programa que não é navegador e endereço que não é o do site (prévia da Vercel, máquina).
// Precisa de três variáveis na Vercel: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e PIZZABRONZ_SEGREDO. Faltando uma,
// a função responde e não grava. PIZZABRONZ_VISITAS com "desligado" para tudo, sem mexer em código.
// O repositório é público: nenhuma dessas chaves entra em arquivo.
// 204 sempre que o pedido é do site (gravou ou não); 403 outra origem; 405 método.
const crypto = require("crypto");

const DESLIGA = new Set(["desligado", "desligada", "nao", "não", "off", "false", "0"]);
const visitasLigadas = (env) => !DESLIGA.has(String(env.PIZZABRONZ_VISITAS || "").trim().toLowerCase());
// Endereço que conta -> nome gravado na coluna site.
const SITES = new Map([["pizzabronz.brztt.com", "pizzabronz.com"], ["pizzabronz.com", "pizzabronz.com"]]);
const HOST_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/;
const TETO_MARCA = 100;

// Robô que se declara, programa que não é navegador e navegador comandado por programa.
const ROBO = /bot\b|bot[\/;) _-]|crawl|spider|slurp|scrap|preview|headless|lighthouse|pagespeed|monitor|uptime|pingdom|curl|wget|python|node|okhttp|go-http|java\/|httpclient|axios|fetch|libwww|phantom|selenium|playwright|puppeteer|electron|facebookexternalhit|whatsapp|telegram|discord|slack|embedly|feed|rss|validator|archive|google-|mediapartners|bingpreview|yandex|baidu|duckduck|semrush|ahrefs|gptbot|claude|anthropic|perplexity|bytespider|ccbot/i;
function ehRobo(req) {
  const ua = String(req.headers["user-agent"] || "");
  if (ua.length < 20 || ua.length > 400 || !/^Mozilla\/5\.0 /.test(ua) || ROBO.test(ua)) return true;
  // Navegador de hoje diz de onde parte o pedido; quando diz, tem de ser do próprio site.
  const sfs = req.headers["sec-fetch-site"];
  return Boolean(sfs && sfs !== "same-origin");
}

function aparelhoDe(ua) {
  const s = String(ua || "");
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(s)) return "tablet";
  if (/Mobi|iPhone|iPod|Android/i.test(s)) return "celular";
  return "computador";
}

function siteDe(req) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase().replace(/:\d+$/, "").replace(/^www\./, "");
  return HOST_RE.test(host) && host.length <= 100 ? host : "";
}

// O site é uma página só.
function caminhoDe(valor) {
  if (typeof valor !== "string") return "";
  const c = valor.split(/[?#]/)[0];
  return c === "/" || c === "/index" || c === "/index.html" ? "/" : "";
}

// Os endereços do próprio site não são origem.
function origemDe(valor, sites = SITES) {
  if (typeof valor !== "string") return null;
  const h = valor.trim().toLowerCase().replace(/^www\./, "");
  if (!h || h.length > 100 || !HOST_RE.test(h) || sites.has(h)) return null;
  return h;
}

function marca(valor) {
  if (typeof valor !== "string") return null;
  const t = valor.replace(/[\p{Cc}\s]+/gu, " ").trim().slice(0, TETO_MARCA);
  return t || null;
}

// Na Vercel o primeiro cabeçalho é escrito pela plataforma e não se forja.
function ipDe(req) {
  return String(req.headers["x-vercel-forwarded-for"] || "").split(",")[0].trim() ||
    String(req.headers["x-real-ip"] || "").trim() ||
    String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "sem-ip";
}

function mesmaOrigem(req) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
  const origem = req.headers.origin || req.headers.referer;
  if (!host || !origem) return false;
  try { return new URL(origem).host.toLowerCase() === host; } catch { return false; }
}

function corpoJson(req) {
  const c = req.body;
  if (c && typeof c === "object" && !Buffer.isBuffer(c)) return c;
  try { return JSON.parse(Buffer.isBuffer(c) ? c.toString("utf8") : String(c || "")); } catch { return null; }
}

function visitanteDe(req, site, segredo, agora) {
  const dia = new Date(agora).toISOString().slice(0, 10);
  return crypto.createHmac("sha256", segredo).update([dia, site, ipDe(req), String(req.headers["user-agent"] || "")].join("\n")).digest("hex").slice(0, 32);
}

// Uma gravação no banco da casa (PostgREST, schema brztt), com a chave de serviço e prazo curto.
function criaGrava(env, fetchFn = fetch) {
  const url = String(env.SUPABASE_URL || "").replace(/\/+$/, "");
  const chave = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) return null;
  return async (linha) => {
    const r = await fetchFn(`${url}/rest/v1/visitas`, {
      method: "POST",
      headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Profile": "brztt", "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(linha),
      signal: AbortSignal.timeout(2500),
    });
    if (!r.ok) throw Object.assign(new Error("banco"), { status: r.status });
  };
}

// "sites" e "grava" se trocam só nos testes.
function criaVisita({ env = process.env, grava = criaGrava(env), agora = () => Date.now(), sites = SITES } = {}) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).end();
    }
    if (!mesmaOrigem(req)) return res.status(403).end();
    const feito = () => res.status(204).end();
    const segredo = env.PIZZABRONZ_SEGREDO;
    if (!visitasLigadas(env) || !grava || !segredo || ehRobo(req)) return feito();
    const site = sites.get(siteDe(req));
    if (!site) return feito();
    const corpo = corpoJson(req) || {};
    const caminho = caminhoDe(corpo.c);
    if (!caminho) return feito();
    const pais = String(req.headers["x-vercel-ip-country"] || "");
    try {
      await grava({
        site, caminho,
        origem: origemDe(corpo.o, sites),
        pais: /^[A-Z]{2}$/.test(pais) ? pais : null,
        aparelho: aparelhoDe(req.headers["user-agent"]),
        campanha: marca(corpo.uc), fonte: marca(corpo.us), meio: marca(corpo.um),
        visitante: visitanteDe(req, site, segredo, agora()),
        convidado: null,
      });
    } catch (e) {
      console.error("[visita] banco-fora", e && e.status ? String(e.status) : "sem-resposta");
    }
    return feito();
  };
}

module.exports = criaVisita();
Object.assign(module.exports, { criaVisita, criaGrava, ehRobo, aparelhoDe, siteDe, caminhoDe, origemDe, visitanteDe, visitasLigadas, SITES });
