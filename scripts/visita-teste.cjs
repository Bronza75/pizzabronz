// Testes do registro de visitas (api/visita.js e visita.js). Banco, segredo e endereços são de mentira.
// Uso: node --test scripts/visita-teste.cjs
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const raiz = path.resolve(__dirname, "..");
const { criaVisita, criaGrava, caminhoDe, visitasLigadas } = require(path.join(raiz, "api", "visita.js"));
const pagina = require(path.join(raiz, "visita.js"));

const ENV = { PIZZABRONZ_SEGREDO: "segredo-de-teste" };
const AGORA = Date.parse("2026-12-14T15:00:00Z");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function avisa({ corpo = { c: "/" }, host = "pizzabronz.com", metodo = "POST", origem, ua = UA, env = ENV, mais = {}, falha = false } = {}) {
  const linhas = [];
  const grava = async (l) => { if (falha) throw Object.assign(new Error("fora"), { status: 500 }); linhas.push(l); };
  const res = { codigo: 0, setHeader() {}, status(c) { res.codigo = c; return res; }, end() { return res; } };
  const req = { method: metodo, body: JSON.stringify(corpo), headers: { host, origin: origem || `https://${host}`, "user-agent": ua, "x-vercel-ip-country": "IT", "x-real-ip": "203.0.113.9", ...mais } };
  await criaVisita({ env, grava, agora: () => AGORA })(req, res);
  return { codigo: res.codigo, linhas };
}

test("grava a abertura da página, sem endereço de rede e sem nome", async () => {
  const r = await avisa({ corpo: { c: "/", o: "www.google.com", us: "instagram" } });
  assert.equal(r.codigo, 204);
  assert.equal(r.linhas.length, 1);
  const l = r.linhas[0];
  assert.deepEqual({ site: l.site, caminho: l.caminho, origem: l.origem, pais: l.pais, aparelho: l.aparelho, fonte: l.fonte, convidado: l.convidado },
    { site: "pizzabronz.com", caminho: "/", origem: "google.com", pais: "IT", aparelho: "computador", fonte: "instagram", convidado: null });
  assert.match(l.visitante, /^[0-9a-f]{32}$/);
  assert.ok(!JSON.stringify(l).includes("203.0.113.9"));
});

test("o endereço novo grava com o nome de sempre, e é o mesmo visitante", async () => {
  const antigo = await avisa();
  for (const host of ["pizzabronz.brztt.com", "www.pizzabronz.com"]) {
    const r = await avisa({ host });
    assert.equal(r.codigo, 204, host);
    assert.equal(r.linhas.length, 1, host);
    assert.equal(r.linhas[0].site, "pizzabronz.com", host);
    assert.equal(r.linhas[0].visitante, antigo.linhas[0].visitante, host);
  }
});

test("os endereços do próprio site não contam como origem", async () => {
  for (const host of ["pizzabronz.brztt.com", "pizzabronz.com"]) {
    for (const o of ["pizzabronz.com", "www.pizzabronz.com", "pizzabronz.brztt.com"]) {
      const r = await avisa({ host, corpo: { c: "/", o } });
      assert.equal(r.linhas[0].origem, null, `${host} <- ${o}`);
    }
  }
  assert.equal((await avisa({ host: "pizzabronz.brztt.com", corpo: { c: "/", o: "brztt.com" } })).linhas[0].origem, "brztt.com");
});

test("não grava: outro endereço, robô, desligado, sem segredo, caminho que não é a página", async () => {
  const casos = [
    { host: "pizzabronz.vercel.app" }, { host: "pizzabronz-git-ramo.vercel.app" }, { ua: "curl/8.5.0" },
    { ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" }, { mais: { "sec-fetch-site": "cross-site" } },
    { env: { ...ENV, PIZZABRONZ_VISITAS: "desligado" } }, { env: {} }, { corpo: { c: "/api/visita" } }, { corpo: {} },
  ];
  for (const c of casos) {
    const r = await avisa(c);
    assert.equal(r.codigo, 204, JSON.stringify(c).slice(0, 80));
    assert.equal(r.linhas.length, 0, JSON.stringify(c).slice(0, 80));
  }
});

test("método e origem; banco fora do ar responde igual", async () => {
  assert.equal((await avisa({ metodo: "GET" })).codigo, 405);
  assert.equal((await avisa({ origem: "https://outro.exemplo" })).codigo, 403);
  assert.equal((await avisa({ falha: true })).codigo, 204);
});

test("sem as variáveis do banco não há gravação; com elas, o pedido vai ao schema brztt", async () => {
  assert.equal(criaGrava({}), null);
  let visto = null;
  const grava = criaGrava({ SUPABASE_URL: "https://banco.exemplo/", SUPABASE_SERVICE_ROLE_KEY: "chave-de-teste" }, async (url, o) => { visto = { url, o }; return { ok: true }; });
  await grava({ site: "pizzabronz.com" });
  assert.equal(visto.url, "https://banco.exemplo/rest/v1/visitas");
  assert.equal(visto.o.headers["Content-Profile"], "brztt");
  assert.equal(caminhoDe("/?utm_source=x"), "/");
  assert.equal(caminhoDe("/outra"), "");
  assert.equal(visitasLigadas({}), true);
});

test("a página: não avisa do arquivo nem com pedido de não acompanhar; o que vai ao ar inclui o script e a função", () => {
  const https = { protocol: "https:" };
  assert.equal(pagina.recusa({}, https), false);
  assert.equal(pagina.recusa({}, { protocol: "file:" }), true);
  assert.equal(pagina.recusa({ globalPrivacyControl: true }, https), true);
  assert.equal(pagina.recusa({ webdriver: true }, https), true);
  assert.deepEqual(pagina.recado({ pathname: "/", search: "?utm_campaign=natal", hostname: "pizzabronz.com" }, "https://www.instagram.com/p/x"), { c: "/", o: "www.instagram.com", uc: "natal" });
  assert.match(fs.readFileSync(path.join(raiz, "index.html"), "utf8"), /<script src="visita\.js" defer><\/script>/);
  const fora = fs.readFileSync(path.join(raiz, ".vercelignore"), "utf8");
  assert.doesNotMatch(fora, /^\/?(api|visita\.js)/m);
  const js = fs.readFileSync(path.join(raiz, "visita.js"), "utf8");
  assert.doesNotMatch(js, /localStorage|sessionStorage|document\.cookie/);
});

test("repositório público: nenhuma chave em arquivo", () => {
  const f = fs.readFileSync(path.join(raiz, "api", "visita.js"), "utf8");
  assert.doesNotMatch(f, /sb_secret|eyJ[A-Za-z0-9_-]{20,}/);
});
