/* Avisar um problema (padrão comum dos sites, 21/12/2026; vault "20 - Dev/Padrões comuns/Sites - avisar um problema").
   O mesmo arquivo em cada site. Todo botão ou link com data-aviso abre a janela "Problema ou sugestão" (nome de 24/12/2026; a pessoa escolhe
   "avisar um problema" ou "dar uma sugestão"; a escolha vai em contexto.tipo). Ela manda a /api/aviso o que a pessoa escreveu,
   o print se ela quiser (só para o e-mail) e o que a página juntou sozinha, que a Privacidade de cada site descreve:
   a tela em que ela estava, o endereço, o aparelho, o tamanho da tela, o tema e os últimos 15 erros desta aba.
   Nunca vai junto: o que a pessoa guardou no site, senha, código, cookie ou outro formulário.
   Ajustes no próprio <script>: data-erros="api" (só os erros da própria API, sem texto de script nem de console: para o site cuja
   promessa é que o conteúdo da pessoa não sai do navegador), data-api (outro endereço da função), data-quem ("o Bronza"; o português faz "ao Bronza" sozinho), data-tela (nome fixo da tela);
   a página pode pôr window.brzAvisoTela = () => 'texto' para dizer em palavras onde a pessoa está.
   Cores: --aviso-fundo, --aviso-tinta, --aviso-apoio, --aviso-linha, --aviso-acento, --aviso-sobre-acento, --aviso-fonte. */
(function () {
  if (window.brzAviso) return;
  var EU = document.currentScript || document.querySelector('script[src*="aviso.js"]');
  var PASTA = EU && EU.src ? EU.src.replace(/[^/]*$/, '') : '/';
  /* data-tirar="nao" no <script> tira o botão "Tirar print da tela" (a Juntada: a tela mostra o documento, que não sai do navegador). */
  var SEM_TELA = !!(EU && EU.getAttribute('data-tirar') === 'nao');
  var EU = document.currentScript || {}, D = EU.dataset || {};
  var API = D.api || '/api/aviso', QUEM = D.quem || 'o Bronza';
  /* Português é o texto aprovado; inglês e italiano valem nas páginas com <html lang="en"> ou "it". */
  var L = (document.documentElement.lang || 'pt').slice(0, 2), Q = QUEM === 'o Bronza' ? (L === 'pt' ? QUEM : 'Bronza') : QUEM;
  var AO = L === 'pt' ? (/^o /.test(Q) ? 'ao ' + Q.slice(2) : /^a /.test(Q) ? 'à ' + Q.slice(2) : 'a ' + Q) : Q;
  var TODOS = {
    pt: { tit: 'Problema ou sugestão', quero: 'Quero', opP: 'avisar um problema', opS: 'dar uma sugestão', oque: 'O que aconteceu?', dica: 'O que você fazia e o que deu errado.', oqueS: 'O que você sugere?', dicaS: 'O que poderia ser diferente ou melhor.', escolhe: 'Anexar print', troca: 'Trocar', tira: 'Remover', copiar: 'copiar o relato', cancelar: 'Cancelar', mandar: 'Enviar', mandando: 'Enviando…', recebido: 'Aviso recebido', recebidoS: 'Sugestão recebida', okEmail: 'O aviso chegou ' + AO + ' por e-mail, com a tela em que você estava. Obrigado.', okBanco: 'O aviso ficou guardado, com a tela em que você estava, e ' + Q + ' vai ler. Obrigado.', okEmailS: 'A sugestão chegou ' + AO + ' por e-mail. Obrigado.', okBancoS: 'A sugestão ficou guardada, e ' + Q + ' vai ler. Obrigado.', fechar: 'Fechar', vazio: 'Escreva o que aconteceu antes de enviar.', vazioS: 'Escreva a sugestão antes de enviar.', naoFoi: 'Não foi enviado, e o seu texto continua no campo. ', semServ: 'O servidor não respondeu. Tente de novo em alguns segundos, ou copie o relato.', semRede: 'Sem conexão. Confira a internet e tente de novo, ou copie o relato.', copiado: 'O relato foi copiado. Cole numa mensagem ' + AO + '.', naoCopiado: 'O relato não foi copiado. Tente enviar de novo daqui a pouco.', printRuim: 'O print não abriu. Escolha outra imagem, ou envie sem ele.', escolhido: 'Print anexado', robo: 'Não preencha', tela: 'Tirar print', tirando: 'Tirando o print…', telaFalhou: 'O print não saiu. Anexe uma imagem, ou envie sem ele.', icone: 'Problema ou sugestão'},
    en: { tit: 'Problem or suggestion', quero: 'I want to', opP: 'report a problem', opS: 'make a suggestion', oque: 'What happened?', dica: 'What you were doing and what went wrong.', oqueS: 'What do you suggest?', dicaS: 'What could be different or better.', escolhe: 'Attach screenshot', troca: 'Change', tira: 'Remove', copiar: 'copy the report', cancelar: 'Cancel', mandar: 'Send', mandando: 'Sending…', recebido: 'Report received', recebidoS: 'Suggestion received', okEmail: Q + ' got your report by e-mail, with the screen you were on. Thank you.', okBanco: 'Your report was saved, with the screen you were on, and ' + Q + ' will read it. Thank you.', okEmailS: Q + ' got your suggestion by e-mail. Thank you.', okBancoS: 'Your suggestion was saved, and ' + Q + ' will read it. Thank you.', fechar: 'Close', vazio: 'Write what happened before sending.', vazioS: 'Write your suggestion before sending.', naoFoi: 'It was not sent, and your text is still in the box. ', semServ: 'The server did not answer. Try again in a few seconds, or copy the report.', semRede: 'No connection. Check your internet and try again, or copy the report.', copiado: 'The report was copied. Paste it in a message to ' + Q + '.', naoCopiado: 'The report was not copied. Try sending it again in a moment.', printRuim: 'The screenshot did not open. Choose another image, or send without it.', escolhido: 'Screenshot attached', robo: 'Leave empty', tela: 'Take screenshot', tirando: 'Taking the screenshot…', telaFalhou: 'The screenshot did not work. Attach an image, or send without it.', icone: 'Problem or suggestion'},
    it: { tit: 'Problema o suggerimento', quero: 'Voglio', opP: 'segnalare un problema', opS: 'dare un suggerimento', oque: 'Che cosa è successo?', dica: 'Che cosa stavi facendo e che cosa è andato storto.', oqueS: 'Che cosa suggerisci?', dicaS: 'Che cosa potrebbe essere diverso o migliore.', escolhe: 'Allega screenshot', troca: 'Cambia', tira: 'Togli', copiar: 'copia la segnalazione', cancelar: 'Annulla', mandar: 'Invia', mandando: 'Invio…', recebido: 'Segnalazione ricevuta', recebidoS: 'Suggerimento ricevuto', okEmail: Q + ' ha ricevuto la tua segnalazione per e-mail, con la schermata in cui ti trovavi. Grazie.', okBanco: 'La segnalazione è stata salvata, con la schermata in cui ti trovavi, e ' + Q + ' la leggerà. Grazie.', okEmailS: Q + ' ha ricevuto il tuo suggerimento per e-mail. Grazie.', okBancoS: 'Il suggerimento è stato salvato e ' + Q + ' lo leggerà. Grazie.', fechar: 'Chiudi', vazio: 'Scrivi che cosa è successo prima di inviare.', vazioS: 'Scrivi il suggerimento prima di inviare.', naoFoi: 'Non è stato inviato e il testo è ancora nel campo. ', semServ: 'Il server non ha risposto. Riprova tra qualche secondo, oppure copia la segnalazione.', semRede: 'Nessuna connessione. Controlla internet e riprova, oppure copia la segnalazione.', copiado: 'La segnalazione è stata copiata. Incollala in un messaggio a ' + Q + '.', naoCopiado: 'La segnalazione non è stata copiata. Riprova a inviarla tra poco.', printRuim: 'Lo screenshot non si è aperto. Scegline un altro, oppure invia senza.', escolhido: 'Screenshot allegato', robo: 'Non compilare', tela: 'Fai screenshot', tirando: 'Screenshot in corso…', telaFalhou: 'Lo screenshot non è riuscito. Allega un’immagine, oppure invia senza.', icone: 'Problema o suggerimento'},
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
    '.brz-aviso .brz-av-cab{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:2px}' +
    '.brz-aviso h2{margin:0;font-size:20px;line-height:1.2;font-weight:600;color:inherit}' +
    '.brz-aviso .brz-av-x{flex:none;width:40px;height:40px;min-height:40px;margin:-8px -8px 0 0;padding:0;display:grid;place-items:center;border:0;background:none;color:var(--aviso-apoio,GrayText)}' +
    '.brz-aviso .brz-av-x svg{width:20px;height:20px}' +
    '.brz-aviso .brz-av-quero{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0}' +
    '.brz-aviso select{font:inherit;font-weight:600;color:inherit;min-height:40px;padding:0 34px 0 12px;border:0;border-radius:8px;background:rgba(128,128,128,.14) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 12 12%27 fill=%27none%27 stroke=%27%23777%27 stroke-width=%271.6%27%3E%3Cpath d=%27M3 4.5l3 3 3-3%27/%3E%3C/svg%3E") no-repeat right 12px center;-webkit-appearance:none;appearance:none;cursor:pointer}' +
    '.brz-aviso select:focus-visible{outline:2px solid var(--aviso-acento,Highlight);outline-offset:2px}' +
    '.brz-aviso select option{color:#111;background:#fff}' +
    '.brz-aviso .brz-av-campo>label{display:block;font-weight:600;font-size:15px;margin:0 0 6px}' +
    '.brz-aviso textarea{width:100%;min-height:120px;resize:vertical;padding:10px 12px;border-radius:10px;border:1px solid var(--aviso-linha,rgba(128,128,128,.5));background:transparent;color:inherit;font:inherit}' +
    '.brz-aviso textarea:focus-visible,.brz-aviso button:focus-visible{outline:2px solid var(--aviso-acento,Highlight);outline-offset:2px}' +
    '.brz-aviso .brz-av-print{display:flex;align-items:center;gap:10px;flex-wrap:wrap}' +
    '.brz-aviso .brz-av-print img{width:56px;height:56px;object-fit:cover;border-radius:8px;border:1px solid var(--aviso-linha,rgba(128,128,128,.35))}' +
    '.brz-aviso .brz-av-pe{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap}' +
    '.brz-aviso .brz-av-erro{margin:0 0 6px;font-size:14px;font-weight:600;color:var(--aviso-vermelho,#b3261e)}.brz-aviso .brz-av-erro:empty{display:none}' +
    '.brz-aviso textarea[aria-invalid=true]{border:2px solid var(--aviso-vermelho,#b3261e)}' +
    '.brz-aviso .brz-av-msg{flex:1 1 100%;margin:0;font-size:14px;min-height:0}' +
    '.brz-aviso .brz-av-msg:empty{display:none}' +
    '.brz-aviso button{font:inherit;font-size:15px;min-height:44px;padding:0 16px;border-radius:999px;cursor:pointer}' +
    '.brz-aviso .brz-av-sec{background:transparent;color:inherit;border:1px solid var(--aviso-linha,rgba(128,128,128,.5))}' +
    '.brz-aviso .brz-av-print .brz-av-sec{display:inline-flex;align-items:center;gap:8px;min-height:40px;border:0;border-radius:8px;background:rgba(128,128,128,.12)}' +
    '.brz-aviso .brz-av-print .brz-av-sec svg{width:18px;height:18px;flex:none}' +
    '.brz-aviso .brz-av-pri{background:var(--aviso-acento,CanvasText);color:var(--aviso-sobre-acento,Canvas);border:1px solid transparent;font-weight:600}' +
    '.brz-aviso .brz-av-pri:disabled{opacity:.6;cursor:default}' +
    '.brz-aviso .brz-av-link{background:none;border:0;padding:0 4px;min-height:44px;color:inherit;text-decoration:underline;text-underline-offset:3px;margin-right:auto}' +
    '.brz-aviso .brz-av-oculto{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.brz-av-icone{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(var(--aviso-icone-baixo,14px) + env(safe-area-inset-bottom,0px));z-index:2147483000;width:44px;height:44px;display:grid;place-items:center;padding:0;border:1px solid var(--aviso-linha,rgba(128,128,128,.35));border-radius:999px;background:var(--aviso-fundo,Canvas);color:var(--aviso-vermelho,#c8382c);box-shadow:0 2px 10px rgba(0,0,0,.14);cursor:pointer;opacity:.9;transition:opacity .15s,box-shadow .15s}' +
    '.brz-av-icone:hover,.brz-av-icone:focus-visible{opacity:1;box-shadow:0 3px 14px rgba(0,0,0,.22);outline:0}' +
    '.brz-av-icone svg{width:20px;height:20px}' +
    '.brz-av-icone.brz-av-no-lugar{position:static;width:40px;height:40px;border:0;background:none;box-shadow:none;color:var(--aviso-vermelho,#c8382c);opacity:1}' +
    '@media print{.brz-av-icone{display:none}}' +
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
      else if (b.hasAttribute('data-av-tela')) tiraTela();
      else if (b.hasAttribute('data-av-print')) dlg.querySelector('#brz-av-arq').click();
      else if (b.hasAttribute('data-av-tira')) { guardaTexto(); print = null; desenha(); }
      else if (b.hasAttribute('data-av-copia')) copia();
    });
    dlg.addEventListener('change', function (e) {
      if (e.target.id === 'brz-av-arq' && e.target.files[0]) escolhe(e.target.files[0]);
      else if (e.target.id === 'brz-av-tipo') { guardaTexto(); tipo = e.target.value === 'sugestao' ? 'sugestao' : 'problema'; desenha(); var s0 = dlg.querySelector('#brz-av-tipo'); if (s0) s0.focus(); }
    });
    dlg.addEventListener('submit', function (e) { e.preventDefault(); manda(); });
    dlg.addEventListener('close', function () { if (!tirando) print = null; });
  }
  var rascunho = '', tirando = false, tipo = 'problema';
  function guardaTexto() { var t = dlg.querySelector('#brz-av-texto'); if (t) rascunho = t.value; }
  function desenha(feito) {
    if (feito) {
      var sg = feito.tipo === 'sugestao';
      dlg.innerHTML = '<form method="dialog"><h2 id="brz-av-tit">' + esc(sg ? T.recebidoS : T.recebido) + '</h2><p role="status" style="margin:0">' +
        esc(feito.email ? (sg ? T.okEmailS : T.okEmail) : (sg ? T.okBancoS : T.okBanco)) +
        '</p><div class="brz-av-pe"><button type="button" class="brz-av-pri" data-av-fecha>' + T.fechar + '</button></div></form>';
      dlg.querySelector('[data-av-fecha]').focus();
      return;
    }
    var sg = tipo === 'sugestao';
    var X = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
    var CLIPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5l-8.6 8.6a5 5 0 0 1-7-7l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l8-8"/></svg>';
    var MIRA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/></svg>';
    dlg.innerHTML = '<form novalidate><div class="brz-av-cab"><h2 id="brz-av-tit">' + esc(T.tit) + '</h2><button type="button" class="brz-av-x" data-av-fecha aria-label="' + esc(T.fechar) + '">' + X + '</button></div>' +
      '<p class="brz-av-quero"><label for="brz-av-tipo">' + esc(T.quero) + '</label><select id="brz-av-tipo"><option value="problema"' + (sg ? '' : ' selected') + '>' + esc(T.opP) + '</option><option value="sugestao"' + (sg ? ' selected' : '') + '>' + esc(T.opS) + '</option></select></p>' +
      '<div class="brz-av-campo"><label for="brz-av-texto">' + esc(sg ? T.oqueS : T.oque) + '</label><p class="brz-av-erro" id="brz-av-erro" role="alert"></p><textarea aria-describedby="brz-av-erro" id="brz-av-texto" rows="5" maxlength="2000" placeholder="' + esc(sg ? T.dicaS : T.dica) + '"></textarea></div>' +
      '<div class="brz-av-print"><button type="button" class="brz-av-sec" data-av-print>' + CLIPE + esc(print ? T.troca : T.escolhe) + '</button>' + (SEM_TELA ? '' : '<button type="button" class="brz-av-sec" data-av-tela>' + MIRA + esc(T.tela) + '</button>') +
      (print ? '<img src="' + print.url + '" alt="' + esc(T.escolhido) + '"><button type="button" class="brz-av-link" data-av-tira>' + esc(T.tira) + '</button>' : '') +
      '<input type="file" accept="image/*" id="brz-av-arq" hidden></div>' +
      '<div class="brz-av-oculto" aria-hidden="true"><label for="brz-av-sitio">' + esc(T.robo) + '</label><input id="brz-av-sitio" name="sitio" tabindex="-1" autocomplete="off"></div>' +
      '<div class="brz-av-pe"><p class="brz-av-msg" id="brz-av-msg" role="alert"></p><button type="button" class="brz-av-link" data-av-copia hidden>' + esc(T.copiar) + '</button>' +
      '<button type="button" class="brz-av-sec" data-av-fecha>' + esc(T.cancelar) + '</button><button type="submit" class="brz-av-pri">' + esc(T.mandar) + '</button></div></form>';
    var t = dlg.querySelector('#brz-av-texto'); t.value = rascunho; t.focus();
  }
  function abre() {
    ctx = junta(); print = null; rascunho = ''; tipo = 'problema';
    if (!dlg) monta();
    desenha();
    mostra();
    dlg.querySelector('#brz-av-texto').focus();
  }
  function mostra() { if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', ''); }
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
    return [(tipo === 'sugestao' ? 'Sugestão no site ' : 'Aviso no site ') + location.hostname, '', String(texto || '').trim(), '', 'Onde eu estava: ' + a.tela, 'Endereço: ' + a.endereco, 'Aparelho: ' + a.aparelho,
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
    var er = dlg.querySelector('#brz-av-erro');
    m.textContent = ''; er.textContent = ''; t.removeAttribute('aria-invalid');
    if (!t.value.trim()) { er.textContent = tipo === 'sugestao' ? T.vazioS : T.vazio; t.setAttribute('aria-invalid', 'true'); t.focus(); return; }
    b.disabled = true; b.textContent = T.mandando;
    var corpo = { texto: t.value, tela: ctx.tela, endereco: ctx.endereco, aparelho: ctx.aparelho, contexto: Object.assign({}, ctx.mais || {}, ctx.contexto, { tipo: tipo }), erros: ctx.erros, sitio: dlg.querySelector('#brz-av-sitio').value };
    if (print) corpo.print = print.b64;
    var falha = function (msg) {
      m.textContent = /^(O aviso|The report|La segnalazione|Não foi|It was not|Non è stato)/.test(msg) ? msg : T.naoFoi + msg;
      cp.hidden = false; b.disabled = false; b.textContent = T.mandar;
    };
    f0Seguro(API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (c) { return { r: r, c: c }; }); })
      .then(function (x) {
        if (!x.r.ok || !x.c || x.c.ok === false) return falha(x.c && x.c.erro && L === 'pt' ? x.c.erro : T.semServ);
        var tp = tipo; rascunho = ''; print = null; desenha({ email: !!x.c.email, tipo: tp });
      }, function () { falha(T.semRede); });
  }
  /* "Tirar print da tela": a janela fecha, a página por trás vira imagem no próprio navegador (print-tela.js, a biblioteca
     modern-screenshot, MIT, carregada só neste clique, da mesma pasta deste arquivo) e a janela volta com o print anexado.
     Sai só o pedaço que estava à vista; a janela e o ícone ficam fora da imagem. */
  function biblioteca() {
    if (window.modernScreenshot) return Promise.resolve(window.modernScreenshot);
    return new Promise(function (ok, nao) {
      var s = document.createElement('script'); s.src = PASTA + 'vendor/print-tela.js';
      s.addEventListener('load', function () { if (window.modernScreenshot) ok(window.modernScreenshot); else nao(new Error('sem biblioteca')); });
      s.addEventListener('error', nao);
      document.head.appendChild(s);
    });
  }
  function quadro() { return new Promise(function (ok) { requestAnimationFrame(function () { requestAnimationFrame(ok); }); }); }
  function corDeFundo() {
    var vazio = function (c) { return !c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)'; };
    var c = getComputedStyle(document.body).backgroundColor;
    if (vazio(c)) c = getComputedStyle(document.documentElement).backgroundColor;
    return vazio(c) ? '#fff' : c;
  }
  /* O que fica parado na tela (cabeçalho fixo, barra presa) sai no lugar em que a pessoa o vê: antes da cópia, cada um ganha
     a posição medida agora, que a cópia aplica; a página em si não muda. */
  function marcaFixos(x, y) {
    var marcados = [];
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
      var pos = getComputedStyle(el).position;
      if (pos !== 'fixed' && pos !== 'sticky') return;
      if (el.closest('.brz-aviso,.brz-av-icone')) return;
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      var v;
      if (pos === 'sticky') {
        var antes = el.style.position; el.style.position = 'static';
        var r0 = el.getBoundingClientRect(); el.style.position = antes;
        v = 'relative,' + (r.top - r0.top) + ',' + (r.left - r0.left);
      } else {
        var anc = el.parentElement;
        while (anc && anc !== document.documentElement && getComputedStyle(anc).position === 'static') anc = anc.parentElement;
        var t = r.top + y, l = r.left + x;
        if (anc && anc !== document.documentElement) { var ra = anc.getBoundingClientRect(); t = r.top - ra.top - anc.clientTop + anc.scrollTop; l = r.left - ra.left - anc.clientLeft + anc.scrollLeft; }
        v = 'absolute,' + t + ',' + l + ',' + r.width + ',' + r.height;
      }
      el.setAttribute('data-brz-fixo', v); marcados.push(el);
    });
    return marcados;
  }
  function soltaFixo(no) {
    if (!no.getAttribute || !no.hasAttribute('data-brz-fixo')) return;
    var v = no.getAttribute('data-brz-fixo').split(','), st = no.style;
    no.removeAttribute('data-brz-fixo');
    st.setProperty('position', v[0], 'important');
    st.setProperty('top', v[1] + 'px', 'important'); st.setProperty('left', v[2] + 'px', 'important');
    st.setProperty('bottom', 'auto', 'important'); st.setProperty('right', 'auto', 'important');
    if (v[0] === 'absolute') { st.setProperty('width', v[3] + 'px', 'important'); st.setProperty('height', v[4] + 'px', 'important'); st.setProperty('margin', '0', 'important'); st.setProperty('transform', 'none', 'important'); }
  }
  function tiraTela() {
    if (tirando) return;
    guardaTexto(); tirando = true;
    var bt = dlg.querySelector('[data-av-tela]'); if (bt) { bt.disabled = true; bt.textContent = T.tirando; }
    var ic = document.querySelector('.brz-av-icone'), x = scrollX, y = scrollY, w = innerWidth, h = innerHeight, fundo = corDeFundo(), marcados = [];
    var nitidez = Math.min(2, window.devicePixelRatio || 1), r = Math.min(1, 1600 / (Math.max(w, h) * nitidez));
    biblioteca().then(function (lib) {
      fecha(); if (ic) ic.style.visibility = 'hidden';
      return quadro().then(function () {
        marcados = marcaFixos(x, y);
        return lib.domToCanvas(document.documentElement, {
          width: w, height: h, scale: nitidez * r, backgroundColor: fundo, timeout: 3000,
          style: { transform: 'translate(' + (-x) + 'px,' + (-y) + 'px)', transformOrigin: '0 0' },
          /* Fora da imagem: a janela, o ícone e as etiquetas <meta> (a da política de segurança, copiada junto, barraria as letras). */
          filter: function (n) {
            if (n.nodeType !== 1) return true;
            if (n.tagName === 'META' || n.classList.contains('brz-aviso') || n.classList.contains('brz-av-icone')) return false;
            /* O que está fora da tela fica fora da cópia: página longa ficaria lenta. */
            if (n.hasAttribute('data-brz-fixo') || n.querySelector('[data-brz-fixo]')) return true;
            var b = n.getBoundingClientRect();
            return !(b.width || b.height) || !(b.bottom < 0 || b.top > h || b.right < 0 || b.left > w);
          },
          onCloneEachNode: soltaFixo
        });
      });
    }).then(function (cv) {
      var url = cv.toDataURL('image/jpeg', 0.85);
      print = { url: url, b64: url.split(',')[1] };
    }).catch(function () { return 'falhou'; }).then(function (res) {
      marcados.forEach(function (el) { el.removeAttribute('data-brz-fixo'); });
      if (ic) ic.style.visibility = '';
      tirando = false; desenha(); mostra();
      if (res === 'falhou') { var m = dlg.querySelector('#brz-av-msg'); if (m) m.textContent = T.telaFalhou; }
    });
  }
  var f0Seguro = function () { return (f0 || window.fetch).apply(window, arguments); };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-aviso]');
    if (!b) return;
    e.preventDefault(); abre();
  });
  /* O ícone em toda página (pedido do Bronza, 21/12/2026, "pelo menos neste começo"; no cabeçalho, ao lado da busca, 22/12/2026):
     entra no elemento com data-aviso-lugar que o site põe no cabeçalho, e o site o desenha pela classe brz-av-icone. Sem esse
     lugar, fica no canto de baixo (--aviso-icone-baixo o sobe). Sai com data-icone="nao" no <script> de um site, ou com
     ICONE = false aqui, nos sites todos. O site que monta o cabeçalho depois chama brzAviso.icone(). */
  var ICONE = true;
  function poeIcone() {
    if (!ICONE || (EU && EU.getAttribute('data-icone') === 'nao') || document.querySelector('.brz-av-icone')) return;
    if (!document.getElementById('brz-aviso-css')) { var st = document.createElement('style'); st.id = 'brz-aviso-css'; st.textContent = CSS; document.head.appendChild(st); }
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'brz-av-icone'; b.setAttribute('data-aviso', ''); b.setAttribute('aria-label', T.icone); b.title = T.icone;
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/><path d="M12 7.5v4"/><path d="M12 13.6v.01"/></svg>';
    var lugar = document.querySelector('[data-aviso-lugar]');
    if (lugar) { b.classList.add('brz-av-no-lugar'); lugar.appendChild(b); } else document.body.appendChild(b);
  }
  if (document.body) poeIcone(); else document.addEventListener('DOMContentLoaded', poeIcone);
  window.brzAviso = { abre: abre, anota: anota, icone: poeIcone };
})();
