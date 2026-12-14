/* Avisa ao próprio site que a página foi aberta (api/visita.js). Um aviso por abertura.
   Vai só o caminho, o nome do site de onde a pessoa veio e as marcas de campanha do link. Não grava nada no navegador.
   Não avisa quando a página abre do arquivo (file://), quando o navegador pede para não ser acompanhado (Global Privacy
   Control ou "não rastrear"), quando é comandado por programa, nem em página aberta por antecipação que ninguém viu. */
(function () {
  "use strict";
  function recado(loc, referrer) {
    var q = new URLSearchParams(loc.search || "");
    var o = "";
    try { if (referrer) o = new URL(referrer).hostname; } catch (e) { o = ""; }
    var r = { c: loc.pathname };
    if (o && o !== loc.hostname) r.o = o;
    [["uc", "utm_campaign"], ["us", "utm_source"], ["um", "utm_medium"]].forEach(function (p) {
      var v = q.get(p[1]);
      if (v) r[p[0]] = v.slice(0, 100);
    });
    return r;
  }
  function recusa(nav, loc) {
    return Boolean(loc.protocol !== "https:" || nav.webdriver || nav.globalPrivacyControl || nav.doNotTrack === "1");
  }
  function monta(win) {
    var doc = win.document, nav = win.navigator;
    if (win.BRZ_VISITA || recusa(nav, win.location)) return false;
    win.BRZ_VISITA = true;
    var manda = function () {
      win.fetch("/api/visita", {
        method: "POST", credentials: "same-origin", keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recado(win.location, doc.referrer)),
      }).catch(function () {});
    };
    if (doc.visibilityState === "visible" || !doc.addEventListener) manda();
    else {
      var quandoVer = function () {
        if (doc.visibilityState !== "visible") return;
        doc.removeEventListener("visibilitychange", quandoVer);
        manda();
      };
      doc.addEventListener("visibilitychange", quandoVer);
    }
    return true;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { recado: recado, recusa: recusa, monta: monta };
  else monta(window);
})();
