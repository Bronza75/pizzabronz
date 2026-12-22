// Reprova a página que usa nome rejeitado pelo guia de textos (TEXTOS.md).
// Lê a lista do bloco "rejeitados" do TEXTOS.md e confere duas coisas:
// 1. o index.html sem CSS e sem comentários (pega texto que só aparece em
//    aviso, resumo de copiar ou relato de erro);
// 2. o texto da página aberta, em vários estados (modos, opções ligadas,
//    seções abertas, gavetas do celular), com título, aria-label e title.
// Uso: node scripts/conferir-textos.cjs   (precisa do pacote playwright com o Chromium)
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const raiz = path.resolve(__dirname, "..");
const guia = fs.readFileSync(path.join(raiz, "TEXTOS.md"), "utf8");
const bloco = guia.match(/```rejeitados\n([\s\S]*?)```/);
if (!bloco) { console.log("TEXTOS.md sem o bloco ```rejeitados."); process.exit(1); }

const regras = bloco[1].split("\n").filter((l) => l.trim()).map((linha) => {
  const soTela = /\s\[tela\]\s*$/.test(linha);
  const [padrao, certo] = linha.replace(/\s\[tela\]\s*$/, "").split(" ⇒ ");
  return { padrao, certo: (certo || "").trim(), re: new RegExp(padrao, "g"), soTela };
});

function achados(texto, onde, regra) {
  const out = [];
  for (const m of texto.matchAll(regra.re)) {
    const ini = Math.max(0, m.index - 40);
    const trecho = texto.slice(ini, m.index + m[0].length + 40).replace(/\s+/g, " ").trim();
    out.push(`${onde}: "${m[0]}" (use ${regra.certo}) … ${trecho} …`);
  }
  return out;
}

(async () => {
  const erros = [];

  // 1. Código-fonte, sem CSS e sem comentários.
  let fonte = fs.readFileSync(path.join(raiz, "index.html"), "utf8")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n").map((l) => l.replace(/(^|[^:"'\\])\/\/.*$/, "$1")).join("\n");
  for (const r of regras) if (!r.soTela) erros.push(...achados(fonte, "index.html", r));

  // 2. Página aberta, em vários estados.
  const navegador = await chromium.launch();
  const textos = [];
  const coletar = async (aba, estado) => {
    textos.push([estado, await aba.evaluate(() => {
      document.querySelectorAll("details").forEach((d) => { d.open = true; });
      const attrs = [...document.querySelectorAll("[aria-label],[title],[placeholder]")]
        .map((el) => [el.getAttribute("aria-label"), el.getAttribute("title"), el.getAttribute("placeholder")].filter(Boolean).join(" | "));
      const meta = document.querySelector('meta[name="description"]');
      const resumo = document.getElementById("resumo");
      return [document.title, meta ? meta.content : "", document.body.innerText, resumo ? resumo.textContent : "", attrs.join("\n")].join("\n");
    })]);
  };
  const pagina = pathToFileURL(path.join(raiz, "index.html")).href;

  const largo = await navegador.newPage({ viewport: { width: 1440, height: 900 } });
  await largo.goto(pagina);
  await largo.waitForFunction(() => document.getElementById("selftest").textContent.trim() !== "");
  await coletar(largo, "computador, modo Receita");
  for (const id of ["doisTamanhos", "sobra2", "assadeira", "gelReal"]) {
    await largo.evaluate((i) => { const el = document.getElementById(i); if (!el.checked) el.click(); }, id);
  }
  await coletar(largo, "computador, opções ligadas");
  await largo.evaluate(() => document.querySelector('input[name="vista"][value="tempo"]').click());
  await coletar(largo, "computador, pergunta da data");
  await largo.evaluate(() => document.getElementById("btn-so-receita").click());
  await largo.evaluate(() => document.querySelector('input[name="modo"][value="inverso"]').click());
  await coletar(largo, "computador, modo Tempo");
  await largo.evaluate(() => {
    const d = new Date(Date.now() + 2 * 86400000);
    const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const campo = document.getElementById("dataPizza");
    campo.value = iso;
    campo.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await coletar(largo, "computador, Quando");

  const celular = await navegador.newPage({ viewport: { width: 390, height: 900 } });
  await celular.goto(pagina);
  await celular.waitForFunction(() => document.getElementById("selftest").textContent.trim() !== "");
  await coletar(celular, "celular, primeira visita");
  await celular.click("#pergunta-massa [data-fechar]"); // a janela "Você marca" abre na primeira visita
  await coletar(celular, "celular");
  for (const gaveta of ["estilos", "peso", "farinha", "agua", "sal", "azeite", "fermento", "fermentacao", "bancada"]) {
    const botao = celular.locator(`[data-sheet='${gaveta}']`).first();
    if (!(await botao.count()) || !(await botao.isVisible())) continue;
    await botao.click();
    await coletar(celular, "celular, gaveta " + gaveta);
    await celular.click("#btn-sheet-fechar");
  }
  await navegador.close();

  for (const [estado, texto] of textos) for (const r of regras) erros.push(...achados(texto, "tela (" + estado + ")", r));

  const unicos = [...new Set(erros)];
  if (unicos.length) {
    console.log("Nome rejeitado pelo guia de textos (TEXTOS.md):\n- " + unicos.join("\n- "));
    process.exit(1);
  }
  console.log("✓ Textos conforme o TEXTOS.md (" + regras.length + " regras, " + textos.length + " estados da página)");
})();
