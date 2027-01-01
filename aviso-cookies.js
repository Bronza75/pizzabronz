/* Aviso de cookies, padrão comum dos sites do Bronza (31/12/2026): faixa escura no pé da tela, um texto só e dois botões; no celular, cartão (01/01/2027).
   Arquivo igual em todos os sites; o que é de cada um vai em data-* na própria tag. Regra e textos: vault, "20 - Dev/Padrões
   comuns/Sites - pé de página, privacidade e cookies". Mudar aqui é mudar lá antes, e em todos.

   Na tag: data-link (página da Privacidade; em outra língua, data-link-en, data-link-it…), data-fundo, data-texto, data-destaque, data-destaque-texto, data-raio, data-letra,
   data-caixa="baixa" (link e botões em minúscula), data-dominio (uma resposta só para o site e o aplicativo),
   data-pergunta (número da pergunta: subir quando entrar medição ou anúncio novo, porque o sim de antes não vale para ele).

   Cookie de medição ou anúncio só carrega por aqui:
     (window.brzCookiesFila = window.brzCookiesFila || []).push(function (aceitou) { if (aceitou) liga(); else desliga(); });
   A função é chamada quando há resposta e de novo se ela mudar; sem resposta, não é chamada.
   Mudar a resposta: depois de respondido, a peça põe o botão no fim da parte de cookies da Privacidade (o elemento de id "cookies");
   fora dela, serve qualquer botão com data-cookies-abrir. */
(function () {
  'use strict';
  if (window.brzCookies) return;
  var tag = document.currentScript || document.querySelector('script[src*="aviso-cookies.js"]');
  var d = (tag && tag.dataset) || {};
  var NOME = 'brz_cookies', DIAS = 180, PERGUNTA = /^\d+$/.test(d.pergunta || '') ? d.pergunta : '1';
  var TEXTOS = {
    pt: ['Este site usa cookies essenciais para funcionar e lembrar as suas preferências. Cookies de medição ou de anúncio só entram se você aceitar. Saiba mais na ', 'Política de Privacidade', 'Recusar', 'Aceitar', 'Aviso de cookies', 'Mudar a resposta sobre cookies'],
    en: ['This site uses essential cookies to work and to remember your preferences. Analytics or advertising cookies are only used if you accept. Learn more in the ', 'Privacy Policy', 'Decline', 'Accept', 'Cookie notice', 'Change your cookie choice'],
    it: ['Questo sito usa cookie essenziali per funzionare e ricordare le tue preferenze. I cookie analitici o pubblicitari entrano solo se accetti. Scopri di più nell’', 'Informativa sulla privacy', 'Rifiuta', 'Accetta', 'Avviso sui cookie', 'Cambia la scelta sui cookie'],
    es: ['Este sitio usa cookies esenciales para funcionar y recordar tus preferencias. Las cookies de análisis o de publicidad solo se usan si aceptas. Más información en la ', 'Política de Privacidad', 'Rechazar', 'Aceptar', 'Aviso de cookies', 'Cambiar la respuesta sobre cookies'],
    fr: ['Ce site utilise des cookies essentiels pour fonctionner et mémoriser vos préférences. Les cookies de mesure d’audience ou de publicité ne servent que si vous acceptez. En savoir plus dans la ', 'Politique de confidentialité', 'Refuser', 'Accepter', 'Avis sur les cookies', 'Modifier votre choix sur les cookies']
  };
  var CSS = 'brz-cookies{all:initial;position:fixed;inset:auto 0 0 0;z-index:2147483000;display:block;box-sizing:border-box;' +
    'padding:14px clamp(16px,4vw,40px) calc(14px + env(safe-area-inset-bottom,0px));background:var(--ck-fundo);color:var(--ck-texto);' +
    'box-shadow:0 -1px 0 rgb(255 255 255/.16);font:400 15px/1.5 var(--ck-letra);-webkit-text-size-adjust:100%}' +
    'brz-cookies[hidden]{display:none}brz-cookies[data-atras]{visibility:hidden}' +
    'brz-cookies .ck-dentro{display:flex;align-items:center;justify-content:space-between;gap:16px 32px;max-width:1040px;margin:0 auto}' +
    'brz-cookies .ck-texto{all:unset;display:block;max-width:680px;color:var(--ck-texto);font:inherit}' +
    'brz-cookies a{all:unset;cursor:pointer;color:var(--ck-texto);text-decoration:underline;text-underline-offset:3px}' +
    'brz-cookies .ck-botoes{display:flex;gap:10px;flex:none}' +
    'brz-cookies button{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;padding:0 24px;border-radius:var(--ck-raio);' +
    'display:inline-flex;align-items:center;justify-content:center;font:600 15px/1.2 var(--ck-letra);color:var(--ck-texto);' +
    'box-shadow:inset 0 0 0 1.5px var(--ck-texto);-webkit-tap-highlight-color:transparent}' +
    'brz-cookies button.ck-sim{background:var(--ck-destaque);color:var(--ck-destaque-texto);box-shadow:none}' +
    'brz-cookies a:focus-visible,brz-cookies button:focus-visible{outline:3px solid var(--ck-texto);outline-offset:3px}' +
    '@media (hover:hover){brz-cookies button:hover{opacity:.88}}' +
    /* celular: cartão solto, com margem em volta; acima de 640 px segue a faixa */
    '@media (max-width:640px){brz-cookies{inset:auto 12px calc(12px + env(safe-area-inset-bottom,0px));padding:16px;border-radius:14px;' +
    'box-shadow:0 0 0 1px rgb(255 255 255/.16),0 10px 30px rgb(0 0 0/.28)}' +
    'brz-cookies .ck-dentro{display:block}brz-cookies .ck-botoes{margin-top:14px}brz-cookies button{flex:1;padding:0 12px}}' +
    'html.brz-cookies-aberto{padding-bottom:var(--brz-cookies-alto,0px);scroll-padding-bottom:var(--brz-cookies-alto,0px)}' +
    '@media (forced-colors:active){brz-cookies{border-top:1px solid}brz-cookies button{border:1px solid}}' +
    '@media print{brz-cookies{display:none}html.brz-cookies-aberto{padding-bottom:0}}';

  var raiz = document.documentElement, faixa = null, volta = null, vigia = null, janelas = null, estilo = null, atual = le();
  var fila = Array.isArray(window.brzCookiesFila) ? window.brzCookiesFila : [], ouvintes = [];

  function le() {
    var m = /(?:^|;\s*)brz_cookies=(\d+)\.(sim|nao)(?:;|$)/.exec(document.cookie || '');
    return m && m[1] === PERGUNTA ? m[2] === 'sim' : null;
  }
  function grava(sim) {
    document.cookie = NOME + '=' + PERGUNTA + '.' + (sim ? 'sim' : 'nao') + '; path=/; max-age=' + DIAS * 86400 + '; samesite=lax' +
      (location.protocol === 'https:' ? '; secure' : '') + (d.dominio && location.hostname.slice(-d.dominio.length) === d.dominio ? '; domain=' + d.dominio : '');
  }
  function chama(fn) { try { fn(atual); } catch (e) { setTimeout(function () { throw e; }); } }
  function ouve(fn) { if (typeof fn !== 'function') return; ouvintes.push(fn); if (atual !== null) chama(fn); }

  function monta() {
    if (!estilo) {
      try { /* folha criada pelo script: passa também onde a política do site barra <style> */
        estilo = new CSSStyleSheet(); estilo.replaceSync(CSS); document.adoptedStyleSheets = Array.from(document.adoptedStyleSheets).concat(estilo);
      } catch (e) { estilo = document.createElement('style'); estilo.textContent = CSS; document.head.appendChild(estilo); }
    }
    var lingua = (raiz.lang || 'pt').slice(0, 2).toLowerCase(), T = TEXTOS[lingua] || TEXTOS.pt;
    var link = (tag && tag.getAttribute('data-link-' + lingua)) || d.link || '/privacidade';
    var baixa = d.caixa === 'baixa' ? function (t) { return t.toLowerCase(); } : function (t) { return t; };
    faixa = document.createElement('brz-cookies');
    faixa.setAttribute('role', 'region'); faixa.setAttribute('aria-label', T[4]); faixa.lang = TEXTOS[lingua] ? lingua : 'pt'; faixa.tabIndex = -1;
    var cores = { fundo: d.fundo || '#121212', texto: d.texto || '#fff', destaque: d.destaque || '#ff7a1a', 'destaque-texto': d.destaqueTexto || '#121212', raio: d.raio || '6px', letra: d.letra || getComputedStyle(document.body).fontFamily || 'sans-serif' };
    Object.keys(cores).forEach(function (k) { faixa.style.setProperty('--ck-' + k, cores[k]); });
    var dentro = document.createElement('div'), p = document.createElement('p'), a = document.createElement('a'), b = document.createElement('div');
    dentro.className = 'ck-dentro'; p.className = 'ck-texto'; b.className = 'ck-botoes';
    a.href = link; a.textContent = baixa(T[1]);
    p.append(T[0], a, '.');
    [[T[2], false], [T[3], true]].forEach(function (x) {
      var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = baixa(x[0]); if (x[1]) bt.className = 'ck-sim';
      bt.addEventListener('click', function () { responde(x[1]); }); b.append(bt);
    });
    dentro.append(p, b); faixa.append(dentro);
    document.body.prepend(faixa); /* antes de tudo: quem anda pelo teclado chega nela primeiro */
  }
  function mede() { if (faixa && !faixa.hidden) raiz.style.setProperty('--brz-cookies-alto', Math.ceil(faixa.getBoundingClientRect().height + 2 * (parseFloat(getComputedStyle(faixa).left) || 0)) + 'px'); }
  /* Janela aberta por cima da faixa (gaveta que sobe do pé, no celular): a faixa sai da frente e volta quando a janela fecha. */
  function olhaJanelas() {
    if (!faixa) return;
    var f = faixa.getBoundingClientRect(), atras = faixa.getAttribute('aria-hidden') === 'true' || Array.prototype.some.call(document.querySelectorAll('[aria-modal="true"],dialog[open]'), function (j) {
      var r = j.getBoundingClientRect();
      return r.width > 0 && r.bottom > f.top && r.top < f.bottom && r.right > 0 && r.left < innerWidth && (!j.checkVisibility || j.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    });
    if (atras !== faixa.hasAttribute('data-atras')) faixa.toggleAttribute('data-atras', atras);
  }
  function vigiaJanelas(liga) {
    if (janelas) { janelas.disconnect(); janelas = null; }
    ['transitionend', 'animationend', 'resize'].forEach(function (n) { (liga ? addEventListener : removeEventListener)(n, olhaJanelas, true); });
    if (!liga) return;
    var marcado = false;
    janelas = new MutationObserver(function () { if (marcado) return; marcado = true; requestAnimationFrame(function () { marcado = false; olhaJanelas(); }); });
    janelas.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open', 'aria-hidden', 'aria-modal', 'data-state'] });
    olhaJanelas();
  }
  function abre(deOnde) {
    if (faixa) faixa.remove();
    monta(); raiz.classList.add('brz-cookies-aberto'); mede();
    if (window.ResizeObserver) { if (vigia) vigia.disconnect(); vigia = new ResizeObserver(mede); vigia.observe(faixa); }
    vigiaJanelas(true);
    volta = deOnde || null; if (volta) faixa.focus({ preventScroll: true });
  }
  function fecha() {
    vigiaJanelas(false);
    if (vigia) { vigia.disconnect(); vigia = null; }
    if (faixa) { faixa.remove(); faixa = null; }
    raiz.classList.remove('brz-cookies-aberto'); raiz.style.removeProperty('--brz-cookies-alto');
    if (volta && volta.isConnected) volta.focus({ preventScroll: true }); volta = null;
  }
  function responde(sim) {
    var mudou = atual !== sim; atual = sim; grava(sim); fecha();
    if (mudou) ouvintes.slice().forEach(chama);
  }

  window.brzCookies = { resposta: function () { return atual; }, abre: abre };
  window.brzCookiesFila = { push: ouve };
  fila.forEach(ouve);
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-cookies-abrir]'); if (b) { e.preventDefault(); abre(b); }
  });
  /* O botão de mudar a resposta. A Privacidade pode chegar sem recarregar a página (Next, React), por isso a vigia. */
  function poeBotao() {
    var c = document.getElementById('cookies'), b = document.getElementById('brz-cookies-mudar');
    if (!c || atual === null || b) return;
    var T = TEXTOS[(raiz.lang || 'pt').slice(0, 2).toLowerCase()] || TEXTOS.pt, titulo = /^H[1-6]$/.test(c.tagName);
    b = document.createElement('button'); b.type = 'button'; b.id = 'brz-cookies-mudar'; b.textContent = d.caixa === 'baixa' ? T[5].toLowerCase() : T[5];
    b.setAttribute('data-cookies-abrir', '');
    b.style.cssText = 'appearance:none;display:block;min-height:44px;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;text-decoration:underline;text-underline-offset:3px;cursor:pointer';
    if (titulo) (c.nextElementSibling || c).after(b); else c.append(b);
  }
  function vigiaBotao() {
    poeBotao(); ouvintes.push(poeBotao);
    var marcado = false;
    new MutationObserver(function () {
      if (marcado) return; marcado = true; requestAnimationFrame(function () { marcado = false; poeBotao(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  function depois() { setTimeout(vigiaBotao, 600); } /* depois de o React assumir a página */
  if (document.readyState === 'complete') depois(); else addEventListener('load', depois);

  function comeca() { if (atual === null && !faixa) abre(); }
  if (document.body) comeca(); else document.addEventListener('DOMContentLoaded', comeca);
})();
