// Testes de uso: o que a pessoa vê e faz na tela, com o relógio parado numa hora conhecida.
// Cada teste abre o index.html num navegador sem tela, como um celular ou um computador.
// Uso: node --test scripts/uso-teste.cjs   (precisa do pacote playwright com o Chromium)
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const pagina = pathToFileURL(path.join(__dirname, "..", "index.html")).href;
// Quinta, 24/12/2026, 16h05: tarde demais para uma massa de 24h que asse no dia seguinte às 13h.
const AGORA = "2026-12-24T16:05:00";
const CELULAR = { width: 390, height: 664 };
const COMPUTADOR = { width: 1440, height: 900 };

let navegador;
before(async () => { navegador = await chromium.launch(); });
after(async () => { await navegador.close(); });

async function abrir(viewport, agora) {
  const contexto = await navegador.newContext({
    viewport, locale: "pt-BR", timezoneId: "America/Sao_Paulo",
    isMobile: viewport.width < 1024, hasTouch: viewport.width < 1024,
  });
  const aba = await contexto.newPage();
  await aba.clock.install({ time: new Date((agora || AGORA) + "-03:00") });
  await aba.goto(pagina);
  await aba.waitForFunction(() => document.getElementById("selftest").textContent.trim() !== "");
  return aba;
}
const texto = (aba, seletor) => aba.locator(seletor).innerText();
const resumo = (aba) => aba.evaluate(() => document.getElementById("resumo").value);
// Põe um valor num campo de número e sai dele, como quem digita e toca fora.
async function digitar(aba, id, valor) {
  await aba.evaluate(([i, v]) => {
    const el = document.getElementById(i);
    el.focus();
    el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
  }, [id, valor]);
}
async function marcarDia(aba, iso, hora) {
  await aba.locator("#proximo-passo button").click();
  await aba.locator("#dataPizza").fill(iso);
  await aba.locator("#horaPizza").fill(hora);
  await aba.locator("#horaPizza").blur();
}
// Volta ao app noutra hora, no mesmo aparelho: o que ficou guardado continua lá.
async function reabrir(aba, agora) {
  await aba.clock.setSystemTime(new Date(agora + "-03:00"));
  await aba.reload();
  await aba.waitForFunction(() => document.getElementById("selftest").textContent.trim() !== "");
}
const irPara = (aba, area) => aba.evaluate((a) => document.querySelector('.topo [data-tab="' + a + '"]').click(), area);

for (const [nome, viewport] of [["celular", CELULAR], ["computador", COMPUTADOR]]) {
  test(nome + ": sem dia marcado, a tela inicial não dá hora de misturar nem de assar", async () => {
    const aba = await abrir(viewport);
    assert.match(await texto(aba, "#proximo-passo"), /Quando sai a primeira pizza\?/);
    const quando = await texto(aba, ".quando");
    assert.doesNotMatch(quando, /Misture/);
    assert.doesNotMatch(quando, /\d{2}\/\d{2}/);
    assert.match(quando, /Tempo total de 8h, sem geladeira, ambiente a 22\s°C\./);
    await aba.context().close();
  });
}

test("sem dia marcado, o resumo copiado traz as etapas sem data", async () => {
  const aba = await abrir(COMPUTADOR);
  const r = await resumo(aba);
  assert.match(r, /1\. Misture\. Ambiente por 5h até a divisão\./);
  assert.doesNotMatch(r, /\d{2}\/\d{2}/);
  await aba.context().close();
});

test("com dia marcado e a hora de misturar vencida, a tela inicial e o resumo avisam", async () => {
  const aba = await abrir(COMPUTADOR);
  await marcarDia(aba, "2026-12-25", "13:00");
  await irPara(aba, "receita");
  assert.match(await texto(aba, "#proximo-passo"), /Próximo passo: Misture/);
  assert.doesNotMatch(await texto(aba, "#proximo-passo"), /estava marcada/);
  await digitar(aba, "total", "24"); // 24h antes das 13h de amanhã são 13h de hoje, e já são 16h05
  assert.match(await texto(aba, "#proximo-passo"), /A mistura estava marcada para quinta, 24\/12 · 13h/);
  assert.match(await resumo(aba), /A mistura estava marcada para quinta, 24\/12 · 13h/);
  await aba.context().close();
});

test("ao marcar o dia, a tela mostra uma hora de misturar só: a da opção aberta", async () => {
  const aba = await abrir(CELULAR);
  await marcarDia(aba, "2026-12-26", "13:00");
  // A receita da tela ainda é a de 8h (misturar às 5h); a opção indicada é outra, e só ela dá hora.
  assert.equal(await aba.locator("#quando-sub").isVisible(), false);
  assert.match(await texto(aba, ".hm-linha.aberto .hm-inicio"), /sexta 25\/12\s+12h/);
  await aba.locator("[data-hm='usar']").click();
  await irPara(aba, "agenda");
  assert.match(await texto(aba, "#quando-sub"), /Misture sexta, 25\/12, 12h para assar sábado, 26\/12, 13h\./);
  await aba.context().close();
});

test("no celular, Usar esta receita cabe na tela junto com o nome da opção aberta", async () => {
  const aba = await abrir(CELULAR);
  await marcarDia(aba, "2026-12-26", "13:00");
  const distancia = await aba.evaluate(() => {
    const topo = document.querySelector(".hm-linha.aberto").getBoundingClientRect().top;
    return document.querySelector("[data-hm='usar']").getBoundingClientRect().bottom - topo;
  });
  assert.ok(distancia <= CELULAR.height, "o botão fica a " + Math.round(distancia) + "px do nome da opção, numa tela de " + CELULAR.height + "px");
  await aba.context().close();
});

test("no dia do preparo, o Cronograma abre nas etapas, sem aviso de opção que não cabe", async () => {
  const aba = await abrir(CELULAR);
  await marcarDia(aba, "2026-12-25", "13:00");
  await aba.locator("[data-hm='usar']").click();
  await reabrir(aba, "2026-12-25T10:30:00");
  assert.match(await texto(aba, "#proximo-passo"), /Próximo passo: Ligue o forno/);
  await aba.locator("#proximo-passo button").click();
  const tela = await texto(aba, "#sec-hora");
  assert.doesNotMatch(tela, /Não cabe mais nenhuma opção/);
  assert.match(tela, /Ligue o forno/);
  // A etapa da vez aparece na tela sem rolar.
  const etapa = await aba.evaluate(() => {
    const r = document.querySelector("#out-cron li.agora").getBoundingClientRect();
    return { topo: r.top, base: r.bottom, texto: document.querySelector("#out-cron li.agora").innerText };
  });
  assert.match(etapa.texto, /Ligue o forno/);
  assert.ok(etapa.topo >= 0 && etapa.base <= CELULAR.height, "a etapa da vez vai de " + Math.round(etapa.topo) + " a " + Math.round(etapa.base) + "px, numa tela de " + CELULAR.height + "px");
  await aba.context().close();
});

test("dias depois da pizza, a tela inicial não repete a hora de misturar que já passou", async () => {
  const aba = await abrir(CELULAR);
  await marcarDia(aba, "2026-12-25", "13:00");
  await aba.locator("[data-hm='usar']").click();
  await reabrir(aba, "2027-01-04T10:00:00");
  assert.match(await texto(aba, "#proximo-passo"), /O dia de pizza já passou/);
  assert.doesNotMatch(await texto(aba, ".quando"), /Misture/);
  await aba.context().close();
});

for (const [nome, viewport] of [["celular", CELULAR], ["computador", COMPUTADOR]]) {
  test(nome + ": o voltar do navegador anda uma tela para trás e não sai do app", async () => {
    const aba = await abrir(viewport);
    await aba.locator("#proximo-passo button").click(); // Receita -> Cronograma
    await irPara(aba, "ajustes");                        // Cronograma -> Ajustes
    assert.equal(await aba.locator("#pref-completa").isVisible(), true);
    await aba.goBack();
    assert.equal(aba.url(), pagina);
    assert.equal(await aba.locator("#dataPizza").isVisible(), true, "voltou ao Cronograma");
    await aba.goBack();
    assert.equal(aba.url(), pagina);
    assert.equal(await aba.locator("#proximo-passo").isVisible(), true, "voltou à Receita");
    await aba.goForward();
    assert.equal(await aba.locator("#dataPizza").isVisible(), true, "avançar leva de novo ao Cronograma");
    await aba.context().close();
  });
}

test("trocar de receita pronta por cima de um ajuste oferece Desfazer, que devolve o ajuste", async () => {
  const aba = await abrir(COMPUTADOR);
  await aba.locator("#preset-bar [data-preset]").nth(1).click();
  assert.equal(await aba.locator("#desfazer").isVisible(), false, "sem ajuste perdido, não há o que desfazer");
  await digitar(aba, "n", "7");
  await aba.locator("#preset-bar [data-preset]").nth(0).click();
  assert.notEqual(await aba.locator("#n").inputValue(), "7");
  assert.match(await texto(aba, "#desfazer"), /Desfazer/);
  await aba.locator("#desfazer button").click();
  assert.equal(await aba.locator("#n").inputValue(), "7");
  assert.equal(await aba.locator("#desfazer").isVisible(), false);
  await aba.context().close();
});

test("Usar esta receita oferece Desfazer, que devolve o tempo que estava na receita", async () => {
  const aba = await abrir(CELULAR);
  await marcarDia(aba, "2026-12-26", "13:00");
  await aba.locator("[data-hm='usar']").click();
  assert.equal(await aba.locator("#total").inputValue(), "25");
  assert.match(await texto(aba, "#desfazer"), /Receita ajustada: 25h, 20h na geladeira, 22\s°C\.\s*Desfazer/);
  await aba.locator("#desfazer button").click();
  assert.equal(await aba.locator("#total").inputValue(), "8");
  await aba.locator("#proximo-passo button").click();
  assert.equal(await aba.locator("[data-hm='usar']").isEnabled(), true, "a opção deixa de estar em uso");
  await aba.context().close();
});

test("no celular, tempo total e geladeira têm atalhos de um toque", async () => {
  const aba = await abrir(CELULAR);
  await aba.locator("[data-abre='tempo']").click();
  await aba.locator("#d-tempo [data-atalho='total'][data-v='24']").click();
  assert.equal(await aba.locator("#total").inputValue(), "24");
  await aba.locator("#d-tempo [data-atalho='frigo'][data-v='18']").click();
  assert.equal(await aba.locator("#frigo").inputValue(), "18");
  assert.match(await texto(aba, ".quando"), /Tempo total de 24h, 18h na geladeira/);
  // Geladeira que não cabe no tempo total não se oferece.
  assert.equal(await aba.locator("#d-tempo [data-atalho='frigo'][data-v='48']").isEnabled(), false);
  await aba.context().close();
});

test("no computador, o campo do tempo total mostra os atalhos ao receber o foco", async () => {
  const aba = await abrir(COMPUTADOR);
  await aba.locator("#total").click();
  await aba.locator(".tem-atalhos [data-atalho='total'][data-v='48']").click();
  assert.equal(await aba.locator("#total").inputValue(), "48");
  await aba.context().close();
});

test("no celular, Enter no painel do tempo vai ao campo seguinte e só fecha no último", async () => {
  const aba = await abrir(CELULAR);
  await aba.locator("[data-abre='tempo']").click();
  const foco = () => aba.evaluate(() => document.activeElement.id);
  const aberto = () => aba.locator("[data-abre='tempo']").getAttribute("aria-expanded");
  await aba.locator("#total").fill("30");
  await aba.keyboard.press("Enter");
  assert.equal(await foco(), "frigo");
  assert.equal(await aberto(), "true");
  await aba.keyboard.press("Enter");
  assert.equal(await foco(), "temp");
  await aba.keyboard.press("Enter");
  assert.equal(await aberto(), "false");
  assert.match(await texto(aba, ".quando"), /Tempo total de 30h/);
  await aba.context().close();
});

test("no computador, a temperatura da opção diz clique, não toque", async () => {
  const aba = await abrir(COMPUTADOR);
  await marcarDia(aba, "2026-12-26", "13:00");
  assert.match(await texto(aba, "[data-hm='temp']"), /clique para mudar/);
  await aba.context().close();
});
