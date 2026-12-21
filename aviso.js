/* Avisar um problema (padrão comum dos sites, 21/12/2026; vault "20 - Dev/Padrões comuns/Sites - avisar um problema").
   O mesmo arquivo em cada site. Todo botão ou link com data-aviso abre a janela; ela manda a /api/aviso o que a pessoa
   escreveu, o print se ela quiser (só para o e-mail) e o que a página juntou sozinha, que a pessoa vê na lista "Junto com o aviso vão":
   a tela em que ela estava, o endereço, o aparelho, o tamanho da tela, o tema e os últimos 15 erros desta aba.
   Nunca vai junto: o que a pessoa guardou no site, senha, código, cookie ou outro formulário.
   Ajustes no próprio <script>: data-erros="api" (só os erros da própria API, sem texto de script nem de console: para o site cuja
   promessa é que o conteúdo da pessoa não sai do navegador), data-api (outro endereço da função), data-quem ("o Bronza"; o português faz "ao Bronza" sozinho), data-tela (nome fixo da tela);
   a página pode pôr window.brzAvisoTela = () => 'texto' para dizer em palavras onde a pessoa está.
   Cores: --aviso-fundo, --aviso-tinta, --aviso-apoio, --aviso-linha, --aviso-acento, --aviso-sobre-acento, --aviso-fonte. */
(function () {
  if (window.brzAviso) return;
  var EU = document.currentScript || {}, D = EU.dataset || {};
  var API = D.api || '/api/aviso', QUEM = D.quem || 'o Bronza';
  /* Português é o texto aprovado; inglês e italiano valem nas páginas com <html lang="en"> ou "it". */
  var L = (document.documentElement.lang || 'pt').slice(0, 2), Q = QUEM === 'o Bronza' ? (L === 'pt' ? QUEM : 'Bronza') : QUEM;
  var AO = L === 'pt' ? (/^o /.test(Q) ? 'ao ' + Q.slice(2) : /^a /.test(Q) ? 'à ' + Q.slice(2) : 'a ' + Q) : Q;
  var TODOS = {
    pt: { tit: 'Avisar um problema', sub: 'Chega direto ' + AO + '.', oque: 'O que aconteceu', dica: 'O que você estava fazendo e o que deu errado.', print: 'Print da tela', opc: '(opcional)', escolhe: 'Anexar um print', troca: 'Trocar', tira: 'Tirar', junto: 'Junto com o aviso vão', onde: 'Onde você estava: ', aparelho: 'O aparelho e o tamanho da tela', erros: 'Os últimos erros da página', mais: 'Os números que estão na tela', semErro: 'Nenhum erro da página até agora', copiar: 'copiar o relato', cancelar: 'Cancelar', mandar: 'Enviar o aviso', mandando: 'Enviando…', recebido: 'Aviso recebido', okEmail: 'O aviso chegou ' + AO + ' por e-mail, com a tela em que você estava. Obrigado.', okBanco: 'O aviso ficou guardado, com a tela em que você estava, e ' + Q + ' vai ler. Obrigado.', fechar: 'Fechar', vazio: 'Escreva o que aconteceu antes de enviar.', naoFoi: 'O aviso não foi enviado, e o seu texto continua no campo. ', semServ: 'O servidor não respondeu. Tente de novo em alguns segundos, ou copie o relato.', semRede: 'Sem conexão. Confira a internet e tente de novo, ou copie o relato.', copiado: 'O relato foi copiado. Cole numa mensagem ' + AO + '.', naoCopiado: 'O relato não foi copiado. Tente enviar o aviso de novo daqui a pouco.', printRuim: 'O print não abriu. Escolha outra imagem, ou envie o aviso sem ele.', escolhido: 'Print anexado', robo: 'Não preencha', nota: 'Não escreva dados pessoais, como CPF, senha ou número de cartão.'},
    en: { tit: 'Report a problem', sub: 'Goes straight to ' + Q + '.', oque: 'What happened', dica: 'What you were doing and what went wrong.', print: 'Screenshot', opc: '(optional)', escolhe: 'Attach a screenshot', troca: 'Change', tira: 'Remove', junto: 'Sent along with the report', onde: 'Where you were: ', aparelho: 'Your device and screen size', erros: 'The latest page errors', mais: 'The numbers on the screen', semErro: 'No page errors so far', copiar: 'copy the report', cancelar: 'Cancel', mandar: 'Send the report', mandando: 'Sending…', recebido: 'Report received', okEmail: Q + ' got your report by e-mail, with the screen you were on. Thank you.', okBanco: 'Your report was saved, with the screen you were on, and ' + Q + ' will read it. Thank you.', fechar: 'Close', vazio: 'Write what happened before sending.', naoFoi: 'The report was not sent, and your text is still in the box. ', semServ: 'The server did not answer. Try again in a few seconds, or copy the report.', semRede: 'No connection. Check your internet and try again, or copy the report.', copiado: 'The report was copied. Paste it in a message to ' + Q + '.', naoCopiado: 'The report was not copied. Try sending it again in a moment.', printRuim: 'The screenshot did not open. Choose another image, or send the report without it.', escolhido: 'Screenshot attached', robo: 'Leave empty', nota: 'Do not include personal details such as passwords or card numbers.'},
    it: { tit: 'Segnala un problema', sub: 'Arriva direttamente a ' + Q + '.', oque: 'Che cosa è successo', dica: 'Che cosa stavi facendo e che cosa è andato storto.', print: 'Screenshot', opc: '(facoltativo)', escolhe: 'Allega uno screenshot', troca: 'Cambia', tira: 'Togli', junto: 'Insieme alla segnalazione vengono inviati', onde: 'Dove ti trovavi: ', aparelho: 'Il dispositivo e le dimensioni dello schermo', erros: 'Gli ultimi errori della pagina', mais: 'I numeri sullo schermo', semErro: 'Nessun errore della pagina finora', copiar: 'copia la segnalazione', cancelar: 'Annulla', mandar: 'Invia la segnalazione', mandando: 'Invio…', recebido: 'Segnalazione ricevuta', okEmail: Q + ' ha ricevuto la tua segnalazione per e-mail, con la schermata in cui ti trovavi. Grazie.', okBanco: 'La segnalazione è stata salvata, con la schermata in cui ti trovavi, e ' + Q + ' la leggerà. Grazie.', fechar: 'Chiudi', vazio: 'Scrivi che cosa è successo prima di inviare.', naoFoi: 'La segnalazione non è stata inviata e il testo è ancora nel campo. ', semServ: 'Il server non ha risposto. Riprova tra qualche secondo, oppure copia la segnalazione.', semRede: 'Nessuna connessione. Controlla internet e riprova, oppure copia la segnalazione.', copiado: 'La segnalazione è stata copiata. Incollala in un messaggio a ' + Q + '.', naoCopiado: 'La segnalazione non è stata copiata. Riprova a inviarla tra poco.', printRuim: 'Lo screenshot non si è aperto. Scegline un altro, oppure invia la segnalazione senza.', escolhido: 'Screenshot allegato', robo: 'Non compilare', nota: 'Non scrivere dati personali, come codice fiscale, password o numero di carta.'},
  };
  var T = TODOS[L] || TODOS.pt;

  /* os últimos erros desta aba: erro de script, promessa sem tratamento, console.error e resposta de erro da própria API */
  var ERROS = [];
  function anota(tipo, texto) {
    var d = new Date(), z = function (n) { return String(n).padStart(2, '0'); };
    ERROS.push({ quando: z(d.getDate()) + '/' + z(d.getMonth() + 1) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds()), tipo: tipo, texto: String(texto || '').slice(0, 600) });
    if (ERROS.length > 15) ERROS.shift();
  }
  var SO_API = D.erros === 'api';
  if (!SO_API) addEventListener('error', function (e) {
    if (!e.message) return;
    anota('script', e.message + (e.filename ? ' (' + e.filename.replace(location.origin, '') + ':' + e.lineno + ')' : ''));
  });
  if (!SO_API) addEventListener('unhandledrejection', function (e) { anota('promessa', e.reason && e.reason.message ? e.reason.message : String(e.reason)); });
  var ce = console.error.bind(console);
  if (!SO_API) console.error = function () {
    var a = Array.prototype.slice.call(arguments);
    try { anota('console', a.map(function (x) { return x && x.message ? x.message : typeof x === 'string' ? x : JSON.stringify(x); }).join(' ')); } catch { anota('console', String(a[0])); }
    ce.apply(null, a);
  };
  if (window.fetch) {
    var f0 = window.fetch;
    window.fetch = function (rec) {
      var url = typeof rec === 'string' ? rec : rec && rec.url || '';
      var caminho = ''; try { var u = new URL(url, location.href); if (u.origin === location.origin) caminho = u.pathname; } catch {}
      var nosso = /^\/api\//.test(caminho) && !/^\/api\/(aviso|visita)/.test(caminho);
      return f0.apply(this, arguments).then(function (r) {
        if (nosso && !r.ok) anota('api', caminho + ': ' + r.status);
        return r;
      }, function (er) {
        if (nosso) anota('api', caminho + ': sem resposta (' + (er && er.message) + ')');
        throw er;
      });
    };
  }

  function tela() {
    if (typeof window.brzAvisoTela === 'function') { try { var t = window.brzAvisoTela(); if (t) return String(t); } catch {} }
    if (D.tela) return D.tela;
    var h = document.querySelector('main h1, h1');
    var titulo = (document.title || '').trim(), h1 = h ? (h.innerText || h.textContent).replace(/\s+/g, ' ').trim() : '';
    return h1 && titulo.indexOf(h1) < 0 ? h1 + ' (' + titulo + ')' : titulo || h1 || location.pathname;
  }
  function endereco() {
    return /[?&](convite|t|token|code|codigo|pin|chave|key|senha|secret|email)=/i.test(location.search) ? location.pathname : location.pathname + location.search;
  }
  function junta() {
    var mm = function (q) { try { return matchMedia(q).matches; } catch { return false; } };
    var fuso = ''; try { fuso = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
    var d = new Date(), z = function (n) { return String(n).padStart(2, '0'); };
    return {
      tela: tela(), endereco: endereco(), aparelho: navigator.userAgent,
      contexto: {
        largura: innerWidth, altura: innerHeight, densidade: devicePixelRatio || 1,
        instalado: mm('(display-mode: standalone)') || navigator.standalone === true,
        tema: document.documentElement.dataset.theme || document.documentElement.dataset.tema || (mm('(prefers-color-scheme: dark)') ? 'sistema (escuro)' : 'sistema (claro)'),
        comRede: navigator.onLine, idioma: navigator.language || '', fuso: fuso,
        horaNoAparelho: z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()),
      },
      erros: ERROS.slice(),
      mais: mais(),
    };
  }
  /* A página pode pôr window.brzAvisoMais = () => ({ chave: 'valor' }) para mandar o que ela mostra (as entradas de uma
     calculadora, por exemplo): só texto curto, número ou sim e não, nunca o que a pessoa guardou na área pessoal. */
  function mais() {
    if (typeof window.brzAvisoMais !== 'function') return null;
    try {
      var m = window.brzAvisoMais(), fora = {}, n = 0;
      if (!m || typeof m !== 'object') return null;
      for (var k in m) {
        var v = m[k];
        if (!/^[a-z][a-zA-Z0-9]{0,30}$/.test(k) || n >= 25) continue;
        if (typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && isFinite(v))) { fora[k] = typeof v === 'string' ? v.slice(0, 300) : v; n++; }
      }
      return n ? fora : null;
    } catch { return null; }
  }

  var CSS = '.brz-aviso{box-sizing:border-box;width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);margin:auto;padding:0;border:1px solid var(--aviso-linha,rgba(128,128,128,.35));border-radius:14px;background:var(--aviso-fundo,Canvas);color:var(--aviso-tinta,CanvasText);font:15px/1.45 var(--aviso-fonte,inherit);box-shadow:0 18px 50px rgba(0,0,0,.25)}' +
    '.brz-aviso::backdrop{background:rgba(0,0,0,.45)}' +
    '.brz-aviso *{box-sizing:border-box}' +
    '.brz-aviso form{display:flex;flex-direction:column;gap:14px;padding:20px}' +
    '.brz-aviso h2{margin:0;font-size:20px;line-height:1.2;font-weight:600;color:inherit}' +
    '.brz-aviso .brz-av-sub{margin:-8px 0 0;color:var(--aviso-apoio,GrayText)}' +
    '.brz-aviso label,.brz-aviso .brz-av-rot{display:block;font-weight:600;font-size:14px;margin:0 0 6px}' +
    '.brz-aviso textarea{width:100%;min-height:120px;resize:vertical;padding:10px 12px;border-radius:10px;border:1px solid var(--aviso-linha,rgba(128,128,128,.5));background:transparent;color:inherit;font:inherit}' +
    '.brz-aviso textarea:focus-visible,.brz-aviso button:focus-visible{outline:2px solid var(--aviso-acento,Highlight);outline-offset:2px}' +
    '.brz-aviso .brz-av-print{display:flex;align-items:center;gap:10px;flex-wrap:wrap}' +
    '.brz-aviso .brz-av-print img{width:56px;height:56px;object-fit:cover;border-radius:8px;border:1px solid var(--aviso-linha,rgba(128,128,128,.35))}' +
    '.brz-aviso .brz-av-nota{margin:6px 0 0;font-size:13px;color:var(--aviso-apoio,GrayText)}' +
    '.brz-aviso ul{margin:0;padding-left:18px;color:var(--aviso-apoio,GrayText);font-size:14px}' +
    '.brz-aviso .brz-av-pe{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap}' +
    '.brz-aviso .brz-av-msg{flex:1 1 100%;margin:0;font-size:14px;min-height:0}' +
    '.brz-aviso .brz-av-msg:empty{display:none}' +
    '.brz-aviso button{font:inherit;font-size:15px;min-height:44px;padding:0 16px;border-radius:999px;cursor:pointer}' +
    '.brz-aviso .brz-av-sec{background:transparent;color:inherit;border:1px solid var(--aviso-linha,rgba(128,128,128,.5))}' +
    '.brz-aviso .brz-av-pri{background:var(--aviso-acento,CanvasText);color:var(--aviso-sobre-acento,Canvas);border:1px solid transparent;font-weight:600}' +
    '.brz-aviso .brz-av-pri:disabled{opacity:.6;cursor:default}' +
    '.brz-aviso .brz-av-link{background:none;border:0;padding:0 4px;min-height:44px;color:inherit;text-decoration:underline;text-underline-offset:3px;margin-right:auto}' +
    '.brz-aviso .brz-av-oculto{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '@media (max-width:480px){.brz-aviso form{padding:16px}.brz-aviso .brz-av-pe button{flex:1 1 auto}}';

  var dlg = null, ctx = null, print = null;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function monta() {
    if (!document.getElementById('brz-aviso-css')) {
      var st = document.createElement('style'); st.id = 'brz-aviso-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    dlg = document.createElement('dialog');
    dlg.className = 'brz-aviso';
    dlg.setAttribute('aria-labelledby', 'brz-av-tit');
    document.body.appendChild(dlg);
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) return fecha();
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-av-fecha')) fecha();
      else if (b.hasAttribute('data-av-print')) dlg.querySelector('#brz-av-arq').click();
      else if (b.hasAttribute('data-av-tira')) { guardaTexto(); print = null; desenha(); }
      else if (b.hasAttribute('data-av-copia')) copia();
    });
    dlg.addEventListener('change', function (e) { if (e.target.id === 'brz-av-arq' && e.target.files[0]) escolhe(e.target.files[0]); });
    dlg.addEventListener('submit', function (e) { e.preventDefault(); manda(); });
    dlg.addEventListener('close', function () { print = null; });
  }
  var rascunho = '';
  function guardaTexto() { var t = dlg.querySelector('#brz-av-texto'); if (t) rascunho = t.value; }
  function desenha(feito) {
    if (feito) {
      dlg.innerHTML = '<form method="dialog"><h2 id="brz-av-tit">' + T.recebido + '</h2><p role="status" style="margin:0">' +
        esc(feito.email ? T.okEmail : T.okBanco) +
        '</p><div class="brz-av-pe"><button type="button" class="brz-av-pri" data-av-fecha>' + T.fechar + '</button></div></form>';
      dlg.querySelector('[data-av-fecha]').focus();
      return;
    }
    var a = ctx, n = a.erros.length;
    dlg.innerHTML = '<form novalidate><h2 id="brz-av-tit">' + esc(T.tit) + '</h2><p class="brz-av-sub">' + esc(T.sub) + '</p>' +
      '<div><label for="brz-av-texto">' + esc(T.oque) + '</label><textarea id="brz-av-texto" rows="5" maxlength="2000" placeholder="' + esc(T.dica) + '" aria-describedby="brz-av-nota"></textarea><p class="brz-av-nota" id="brz-av-nota">' + esc(T.nota) + '</p></div>' +
      '<div><span class="brz-av-rot">' + esc(T.print) + ' <span style="font-weight:400">' + esc(T.opc) + '</span></span><div class="brz-av-print"><button type="button" class="brz-av-sec" data-av-print>' + esc(print ? T.troca : T.escolhe) + '</button>' +
      (print ? '<img src="' + print.url + '" alt="' + esc(T.escolhido) + '"><button type="button" class="brz-av-link" data-av-tira>' + esc(T.tira) + '</button>' : '') +
      '<input type="file" accept="image/*" id="brz-av-arq" hidden></div></div>' +
      '<div><span class="brz-av-rot">' + esc(T.junto) + '</span><ul><li>' + esc(T.onde + a.tela) + '</li><li>' + esc(T.aparelho) + ' (' + a.contexto.largura + ' × ' + a.contexto.altura + ')</li><li>' +
      esc(n ? T.erros + ' (' + n + ')' : T.semErro) + '</li>' + (a.mais ? '<li>' + esc(T.mais) + '</li>' : '') + '</ul></div>' +
      '<div class="brz-av-oculto" aria-hidden="true"><label for="brz-av-sitio">' + esc(T.robo) + '</label><input id="brz-av-sitio" name="sitio" tabindex="-1" autocomplete="off"></div>' +
      '<div class="brz-av-pe"><p class="brz-av-msg" id="brz-av-msg" role="alert"></p><button type="button" class="brz-av-link" data-av-copia hidden>' + esc(T.copiar) + '</button>' +
      '<button type="button" class="brz-av-sec" data-av-fecha>' + esc(T.cancelar) + '</button><button type="submit" class="brz-av-pri">' + esc(T.mandar) + '</button></div></form>';
    var t = dlg.querySelector('#brz-av-texto'); t.value = rascunho; t.focus();
  }
  function abre() {
    ctx = junta(); print = null; rascunho = '';
    if (!dlg) monta();
    desenha();
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    dlg.querySelector('#brz-av-texto').focus();
  }
  function fecha() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

  function escolhe(arq) {
    guardaTexto();
    var url = URL.createObjectURL(arq), img = new Image();
    img.onload = function () {
      var lado = Math.max(img.width, img.height), k = Math.min(1, 1600 / lado);
      var cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      print = { url: url, b64: cv.toDataURL('image/jpeg', 0.85).split(',')[1] };
      desenha();
    };
    img.onerror = function () { var m = dlg.querySelector('#brz-av-msg'); if (m) m.textContent = T.printRuim; };
    img.src = url;
  }
  function relato(texto) {
    var a = ctx, er = a.erros.slice(-5).map(function (e) { return '- ' + e.quando + ' · ' + e.tipo + ' · ' + e.texto; });
    return ['Aviso no site ' + location.hostname, '', String(texto || '').trim(), '', 'Onde eu estava: ' + a.tela, 'Endereço: ' + a.endereco, 'Aparelho: ' + a.aparelho,
      'Tela: ' + a.contexto.largura + ' × ' + a.contexto.altura + ', tema ' + a.contexto.tema, 'Hora no aparelho: ' + a.contexto.horaNoAparelho,
      '', a.mais ? Object.keys(a.mais).map(function (k) { return k + ': ' + a.mais[k]; }).join('\n') : '', '', er.length ? 'Últimos erros da página:' : 'Nenhum erro da página registrado nesta aba.'].concat(er).join('\n');
  }
  function copia() {
    var t = dlg.querySelector('#brz-av-texto'), m = dlg.querySelector('#brz-av-msg'), txt = relato(t ? t.value : '');
    var diz = function (ok) { m.textContent = ok ? T.copiado : T.naoCopiado; };
    var aMao = function () {
      var x = document.createElement('textarea'); x.value = txt; x.setAttribute('readonly', ''); x.style.position = 'fixed'; x.style.opacity = '0';
      dlg.appendChild(x); x.select(); var ok = false; try { ok = document.execCommand('copy'); } catch {} x.remove(); diz(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { diz(true); }, aMao); else aMao();
  }
  function manda() {
    var t = dlg.querySelector('#brz-av-texto'), m = dlg.querySelector('#brz-av-msg'), b = dlg.querySelector('.brz-av-pri'), cp = dlg.querySelector('[data-av-copia]');
    m.textContent = '';
    if (!t.value.trim()) { m.textContent = T.vazio; t.focus(); return; }
    b.disabled = true; b.textContent = T.mandando;
    var corpo = { texto: t.value, tela: ctx.tela, endereco: ctx.endereco, aparelho: ctx.aparelho, contexto: ctx.mais ? Object.assign({}, ctx.mais, ctx.contexto) : ctx.contexto, erros: ctx.erros, sitio: dlg.querySelector('#brz-av-sitio').value };
    if (print) corpo.print = print.b64;
    var falha = function (msg) {
      m.textContent = /^(O aviso|The report|La segnalazione)/.test(msg) ? msg : T.naoFoi + msg;
      cp.hidden = false; b.disabled = false; b.textContent = T.mandar;
    };
    f0Seguro(API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (c) { return { r: r, c: c }; }); })
      .then(function (x) {
        if (!x.r.ok || !x.c || x.c.ok === false) return falha(x.c && x.c.erro && L === 'pt' ? x.c.erro : T.semServ);
        rascunho = ''; print = null; desenha({ email: !!x.c.email });
      }, function () { falha(T.semRede); });
  }
  var f0Seguro = function () { return (f0 || window.fetch).apply(window, arguments); };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-aviso]');
    if (!b) return;
    e.preventDefault(); abre();
  });
  window.brzAviso = { abre: abre, anota: anota };
})();
