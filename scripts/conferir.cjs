// Abre o index.html num navegador sem tela e exige "Conferência interna OK".
// Uso: node scripts/conferir.cjs   (precisa do pacote playwright com o Chromium)
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

(async () => {
const raiz = path.resolve(__dirname, "..");
const pagina = pathToFileURL(path.join(raiz, "index.html")).href;

const navegador = await chromium.launch();
const aba = await navegador.newPage();
const errosJs = [];
aba.on("pageerror", (e) => errosJs.push(e.message));
await aba.goto(pagina);
const el = aba.locator("#selftest");
await el.waitFor({ state: "attached" }); // o selo fica escondido quando a conferência passa
await aba.waitForFunction(() => document.getElementById("selftest").textContent.trim() !== "");
const texto = (await el.textContent()).trim();
await navegador.close();

console.log(texto);
if (errosJs.length) console.log("Erro de JavaScript na página: " + errosJs.join(" | "));
process.exit(texto.includes("Conferência interna OK") && !errosJs.length ? 0 : 1);
})();
