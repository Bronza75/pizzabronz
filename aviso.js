/* Avisar um problema (padrão comum dos sites, 21/12/2026; vault "20 - Dev/Padrões comuns/Sites - avisar um problema").
   O mesmo arquivo em cada site. Todo botão ou link com data-aviso abre a janela "Problema ou sugestão" (nome de 24/12/2026; a pessoa escolhe
   "avisar um problema" ou "dar uma sugestão"; a escolha vai em contexto.tipo). Ela manda a /api/aviso o que a pessoa escreveu,
   o print se ela quiser (só para o e-mail) e o que a página juntou sozinha, que a Privacidade de cada site descreve:
   a tela em que ela estava, o endereço, o aparelho, o tamanho da tela, o tema e os últimos 15 erros desta aba.
   Nunca vai junto: o que a pessoa guardou no site, senha, código, cookie ou outro formulário.
   Ajustes no próprio <script>: data-erros="api" (só os erros da própria API, sem texto de script nem de console: para o site cuja
   promessa é que o conteúdo da pessoa não sai do navegador), data-api (outro endereço da função), data-quem ("o Bronza"; o português faz "ao Bronza" sozinho), data-tela (nome fixo da tela);
   a página pode pôr window.brzAvisoTela = () => 'texto' para dizer em palavras onde a pessoa está.
   No site com resposta.js, a janela ganha a lista das respostas e a confirmação diz onde a resposta aparece (26/12/2026).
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
    pt: { tit: 'Problema ou sugestão', quero: 'Quero', opP: 'avisar um problema', opS: 'dar uma sugestão', oque: 'O que aconteceu?', dica: 'O que você fazia e o que deu errado.', oqueS: 'O que você sugere?', dicaS: 'O que poderia ser diferente ou melhor.', escolhe: 'Anexar print', troca: 'Trocar', tira: 'Remover', copiar: 'copiar o relato', cancelar: 'Cancelar', mandar: 'Enviar', mandando: 'Enviando…', recebido: 'Aviso recebido', recebidoS: 'Sugestão recebida', ok: 'Obrigado por avisar.', okS: 'Obrigado pela sugestão.', aqui: 'A resposta aparecerá aqui {no}.', fechar: 'Fechar', vazio: 'Escreva o que aconteceu antes de enviar.', vazioS: 'Escreva a sugestão antes de enviar.', naoFoi: 'Não foi enviado, e o seu texto continua no campo. ', semServ: 'O servidor não respondeu. Tente de novo em alguns segundos, ou copie o relato.', semRede: 'Sem conexão. Confira a internet e tente de novo, ou copie o relato.', copiado: 'O relato foi copiado. Cole numa mensagem ' + AO + '.', naoCopiado: 'O relato não foi copiado. Tente enviar de novo daqui a pouco.', printRuim: 'O print não abriu. Escolha outra imagem, ou envie sem ele.', escolhido: 'Print anexado', robo: 'Não preencha', tela: 'Tirar print', tirando: 'Tirando o print…', telaFalhou: 'O print não saiu. Anexe uma imagem, ou envie sem ele.', icone: 'Problema ou sugestão'},
    en: { tit: 'Problem or suggestion', quero: 'I want to', opP: 'report a problem', opS: 'make a suggestion', oque: 'What happened?', dica: 'What you were doing and what went wrong.', oqueS: 'What do you suggest?', dicaS: 'What could be different or better.', escolhe: 'Attach screenshot', troca: 'Change', tira: 'Remove', copiar: 'copy the report', cancelar: 'Cancel', mandar: 'Send', mandando: 'Sending…', recebido: 'Report received', recebidoS: 'Suggestion received', ok: 'Thank you for reporting it.', okS: 'Thank you for the suggestion.', aqui: 'The reply will appear here on the site.', fechar: 'Close', vazio: 'Write what happened before sending.', vazioS: 'Write your suggestion before sending.', naoFoi: 'It was not sent, and your text is still in the box. ', semServ: 'The server did not answer. Try again in a few seconds, or copy the report.', semRede: 'No connection. Check your internet and try again, or copy the report.', copiado: 'The report was copied. Paste it in a message to ' + Q + '.', naoCopiado: 'The report was not copied. Try sending it again in a moment.', printRuim: 'The screenshot did not open. Choose another image, or send without it.', escolhido: 'Screenshot attached', robo: 'Leave empty', tela: 'Take screenshot', tirando: 'Taking the screenshot…', telaFalhou: 'The screenshot did not work. Attach an image, or send without it.', icone: 'Problem or suggestion'},
    it: { tit: 'Problema o suggerimento', quero: 'Voglio', opP: 'segnalare un problema', opS: 'dare un suggerimento', oque: 'Che cosa è successo?', dica: 'Che cosa stavi facendo e che cosa è andato storto.', oqueS: 'Che cosa suggerisci?', dicaS: 'Che cosa potrebbe essere diverso o migliore.', escolhe: 'Allega screenshot', troca: 'Cambia', tira: 'Togli', copiar: 'copia la segnalazione', cancelar: 'Annulla', mandar: 'Invia', mandando: 'Invio…', recebido: 'Segnalazione ricevuta', recebidoS: 'Suggerimento ricevuto', ok: 'Grazie per la segnalazione.', okS: 'Grazie per il suggerimento.', aqui: 'La risposta apparirà qui sul sito.', fechar: 'Chiudi', vazio: 'Scrivi che cosa è successo prima di inviare.', vazioS: 'Scrivi il suggerimento prima di inviare.', naoFoi: 'Non è stato inviato e il testo è ancora nel campo. ', semServ: 'Il server non ha risposto. Riprova tra qualche secondo, oppure copia la segnalazione.', semRede: 'Nessuna connessione. Controlla internet e riprova, oppure copia la segnalazione.', copiado: 'La segnalazione è stata copiata. Incollala in un messaggio a ' + Q + '.', naoCopiado: 'La segnalazione non è stata copiata. Riprova a inviarla tra poco.', printRuim: 'Lo screenshot non si è aperto. Scegline un altro, oppure invia senza.', escolhido: 'Screenshot allegato', robo: 'Non compilare', tela: 'Fai screenshot', tirando: 'Screenshot in corso…', telaFalhou: 'Lo screenshot non è riuscito. Allega un’immagine, oppure invia senza.', icone: 'Problema o suggerimento'},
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

  /* Hierarquia (Bronza, 01/01/2027, "caixa única"): a frase do que a pessoa quer, a caixa em que ela escreve, o Enviar. */
  var CSS = '.brz-aviso{--av-t:var(--aviso-tinta,CanvasText);--av-f:var(--aviso-fundo,Canvas);--av-2:var(--aviso-apoio,color-mix(in srgb,var(--av-t) 62%,var(--av-f)));--av-l:var(--aviso-linha,rgba(128,128,128,.3));--av-l2:rgba(128,128,128,.55);--av-a:var(--aviso-acento,var(--av-t));--av-sa:var(--aviso-sobre-acento,var(--av-f));--av-v:var(--aviso-vermelho,color-mix(in srgb,#d3302a 82%,var(--av-t)));--av-s:rgba(128,128,128,.13);--av-r:var(--aviso-raio,12px);box-sizing:border-box;width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);margin:auto;padding:0;border:1px solid var(--av-l);border-radius:calc(var(--av-r) + 4px);background:var(--av-f);color:var(--av-t);font:400 16px/1.45 var(--aviso-fonte,inherit);letter-spacing:0;text-align:left;box-shadow:0 24px 64px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.08)}' +
    '.brz-aviso::backdrop{background:rgba(0,0,0,.45)}' +
    '.brz-aviso *{box-sizing:border-box}' +
    '.brz-aviso [hidden]{display:none!important}' +
    '.brz-aviso form{display:flex;flex-direction:column;margin:0;padding:20px 24px 24px}' +
    '.brz-aviso h2{margin:0;padding:0;border:0;font:inherit;font-size:20px;line-height:1.25;font-weight:600;letter-spacing:-.01em;color:inherit;text-transform:none}' +
    '.brz-aviso .brz-av-fim{margin:8px 0 0;max-width:none}' +
    '.brz-aviso button{margin:0;font:inherit;color:inherit;text-transform:none;letter-spacing:0;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.brz-aviso :is(button,select,summary):focus-visible{outline:2px solid var(--av-t);outline-offset:2px}' +
    '.brz-aviso .brz-av-cab{display:flex;align-items:center;justify-content:space-between;gap:12px}' +
    '.brz-aviso .brz-av-x{flex:none;width:36px;height:36px;min-height:0;margin:-4px -8px -4px 0;padding:0;display:grid;place-items:center;border:0;border-radius:calc(var(--av-r) - 4px);background:none;color:var(--av-2)}' +
    '.brz-aviso .brz-av-x svg{width:18px;height:18px}' +
    '.brz-aviso .brz-av-campo>label{display:block;margin:0 0 4px;font-size:14px;line-height:1.3;font-weight:600;color:inherit}' +
    '.brz-aviso textarea{display:block;width:100%;min-height:118px;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;resize:none;font:inherit;font-size:16px;line-height:1.45;color:inherit;outline:0}' +
    '.brz-aviso textarea::placeholder{color:var(--av-2);opacity:1}' +
    '.brz-aviso .brz-av-erro{margin:0 0 4px;max-width:none;font-size:14px;line-height:1.35;font-weight:600;color:var(--av-v)}' +
    '.brz-aviso .brz-av-erro:empty{display:none}' +
    '.brz-aviso .brz-av-print{display:flex;align-items:center;flex-wrap:wrap;margin:8px 0 0 -9px}' +
    '.brz-aviso .brz-av-print button{display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:0 9px;border:0;border-radius:calc(var(--av-r) - 4px);background:none;color:var(--av-2);font-size:14px;font-weight:400;white-space:nowrap}' +
    '.brz-aviso .brz-av-print button:disabled{opacity:.6;cursor:default}' +
    '.brz-aviso .brz-av-print svg{flex:none;width:18px;height:18px}' +
    '.brz-aviso .brz-av-print img{flex:none;width:36px;height:36px;margin:0 2px 0 10px;object-fit:cover;border-radius:6px;border:1px solid var(--av-l)}' +
    '.brz-aviso .brz-av-pe{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin:20px 0 0}' +
    '.brz-aviso .brz-av-aviso{flex:1 1 100%;margin:0 0 4px;padding:10px 12px;border-radius:calc(var(--av-r) - 4px);background:var(--av-s)}' +
    '.brz-aviso .brz-av-aviso[data-tom=erro]{background:color-mix(in srgb,var(--av-v) 11%,transparent)}' +
    '.brz-aviso .brz-av-msg{margin:0;max-width:none;font-size:14px;line-height:1.4}' +
    '.brz-aviso .brz-av-link{display:block;min-height:32px;margin:2px 0 -6px;padding:0;border:0;background:none;font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px}' +
    '@media (pointer:coarse){.brz-aviso .brz-av-link{min-height:44px;margin:0 0 -10px}}' +
    '.brz-aviso .brz-av-sec{min-height:44px;padding:0 14px;border:0;border-radius:var(--av-r);background:none;font-size:15px;font-weight:400}' +
    '.brz-aviso .brz-av-pri{min-height:44px;min-width:112px;padding:0 20px;border:0;border-radius:var(--av-r);background:var(--av-a);color:var(--av-sa);font-size:15px;font-weight:600}' +
    '.brz-aviso .brz-av-pri:disabled{opacity:.6;cursor:default}' +
    '.brz-aviso .brz-av-oculto{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.brz-aviso .brz-av-resps{margin:8px 0 0}' +
    '.brz-aviso .brz-av-resps summary{font-size:14px;font-weight:400;color:var(--av-2)}' +
    '.brz-aviso .brz-av-resps .rc-item{margin:0;padding:12px 0;border:0;border-top:1px solid var(--av-l);border-radius:0}' +
    '@media (hover:hover){.brz-aviso :is(.brz-av-x,.brz-av-sec,.brz-av-print button):hover:not(:disabled){background:var(--av-s);color:var(--av-t)}.brz-aviso .brz-av-pri:hover:not(:disabled){opacity:.88}}' +
    '.brz-av-icone{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(var(--aviso-icone-baixo,14px) + env(safe-area-inset-bottom,0px));z-index:2147483000;width:44px;height:44px;display:grid;place-items:center;padding:0;border:1px solid var(--aviso-linha,rgba(128,128,128,.35));border-radius:999px;background:var(--aviso-fundo,Canvas);color:var(--aviso-vermelho,#c8382c);box-shadow:0 2px 10px rgba(0,0,0,.14);cursor:pointer;opacity:.9;transition:opacity .15s,box-shadow .15s}' +
    '.brz-av-icone:hover,.brz-av-icone:focus-visible{opacity:1;box-shadow:0 3px 14px rgba(0,0,0,.22);outline:0}' +
    '.brz-av-icone svg{width:20px;height:20px}' +
    '.brz-av-icone.brz-av-no-lugar{position:static;width:40px;height:40px;border:0;background:none;box-shadow:none;color:var(--aviso-vermelho,#c8382c);opacity:1}' +
    '@media print{.brz-av-icone{display:none}}' +
    '.brz-aviso .brz-av-cab h2{font-size:14px;line-height:1.3;letter-spacing:0;color:var(--av-2)}' +
    '.brz-aviso .brz-av-quero{display:flex;align-items:center;flex-wrap:wrap;gap:0 .32em;margin:4px 0 0;max-width:none;font-size:22px;line-height:1.25;letter-spacing:-.015em}' +
    '.brz-aviso .brz-av-quero label{margin:0;font-weight:400;color:inherit}' +
    '.brz-aviso select#brz-av-tipo{-webkit-appearance:none;appearance:none;max-width:100%;min-height:40px;margin:0;padding:0 24px 0 0;border:0;border-radius:6px;background:transparent url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2714%27 height=%2714%27 viewBox=%270 0 12 12%27 fill=%27none%27 stroke=%27%23777%27 stroke-width=%271.6%27%3E%3Cpath d=%27M3 4.5l3 3 3-3%27/%3E%3C/svg%3E") no-repeat right 2px center;font:inherit;font-weight:600;letter-spacing:inherit;color:inherit;cursor:pointer}' +
    '.brz-aviso select option{font-size:16px;font-weight:400;color:#111;background:#fff}' +
    '.brz-aviso .brz-av-campo{display:flex;flex-direction:column;margin:14px 0 0;padding:12px 14px 6px;border:1px solid var(--av-l2);border-radius:var(--av-r);cursor:text}' +
    '.brz-aviso .brz-av-campo:focus-within{border-color:var(--av-t);box-shadow:0 0 0 .5px var(--av-t)}' +
    '.brz-aviso .brz-av-campo:has(textarea[aria-invalid=true]){border-color:var(--av-v);box-shadow:0 0 0 1px var(--av-v)}' +
    '.brz-aviso .brz-av-print img+[data-av-print] svg{display:none}' +
    '@media (max-width:480px){.brz-aviso:not(.brz-av-feito) .brz-av-pe .brz-av-pri{flex:1 1 auto}}' +
    /* No toque, com o teclado aberto: a janela fica no alto, não passa da parte livre da tela e o pé com o Enviar não some.
       As duas medidas vêm de medeTela(). */
    '@media (pointer:coarse){.brz-aviso{margin:calc(var(--brz-av-topo,0px) + 8px) auto auto;max-height:calc(var(--brz-av-alto,100dvh) - 16px);scroll-padding-bottom:72px}.brz-aviso form{padding:14px 16px 0}.brz-aviso .brz-av-x{width:44px;height:44px;margin:-12px -12px -12px 0}.brz-aviso .brz-av-quero{margin-top:0;font-size:21px}.brz-aviso select#brz-av-tipo{min-height:44px}.brz-aviso .brz-av-campo{margin-top:6px;padding:10px 12px 2px}.brz-aviso textarea{min-height:0}.brz-aviso .brz-av-print{margin-top:2px}.brz-aviso .brz-av-print button{min-height:44px}.brz-aviso .brz-av-pe{position:sticky;bottom:0;z-index:1;margin:0 -16px;padding:8px 16px 10px;background:var(--av-f)}}';
  var TOQUE = window.matchMedia && matchMedia('(pointer:coarse)').matches;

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
      if (e.target.classList.contains('brz-av-campo') || e.target.classList.contains('brz-av-print')) return dlg.querySelector('#brz-av-texto').focus();
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-av-fecha')) fecha();
      else if (b.hasAttribute('data-av-tela')) tiraTela();
      else if (b.hasAttribute('data-av-print')) dlg.querySelector('#brz-av-arq').click();
      else if (b.hasAttribute('data-av-tira')) { guardaTexto(); print = null; desenha(); }
      else if (b.hasAttribute('data-av-copia')) copia();
    });
    dlg.addEventListener('change', function (e) {
      if (e.target.id === 'brz-av-arq' && e.target.files[0]) escolhe(e.target.files[0]);
      else if (e.target.id === 'brz-av-tipo') trocaTipo(e.target.value);
    });
    dlg.addEventListener('mousedown', function (e) { if (/brz-av-(campo|print)/.test(e.target.className)) e.preventDefault(); });
    dlg.addEventListener('submit', function (e) { e.preventDefault(); manda(); });
    dlg.addEventListener('close', function () { if (!tirando) print = null; });
    if (TOQUE && window.visualViewport) { visualViewport.addEventListener('resize', medeTela); visualViewport.addEventListener('scroll', medeTela); }
  }
  /* O teclado do celular não encolhe a página: quem diz o que sobrou da tela é o visualViewport. Com a página ampliada pelos
     dedos, a altura volta à medida sem ampliação e o deslocamento não conta, para a janela não correr atrás do dedo. */
  function medeTela() {
    var v = window.visualViewport; if (!v || !dlg) return;
    dlg.style.setProperty('--brz-av-alto', Math.round(v.height * v.scale) + 'px');
    dlg.style.setProperty('--brz-av-topo', (v.scale > 1.01 ? 0 : Math.max(0, Math.round(v.offsetTop))) + 'px');
  }
  var rascunho = '', tirando = false, tipo = 'problema';
  function guardaTexto() { var t = dlg.querySelector('#brz-av-texto'); if (t) rascunho = t.value; }
  /* A escolha troca o rótulo e a dica no lugar: o campo não perde o foco nem o texto, e o teclado do celular não fecha. */
  function trocaTipo(v) {
    tipo = v === 'sugestao' ? 'sugestao' : 'problema';
    var sg = tipo === 'sugestao', r = dlg.querySelector('#brz-av-rot'), t = dlg.querySelector('#brz-av-texto'), er = dlg.querySelector('#brz-av-erro');
    if (r) r.textContent = sg ? T.oqueS : T.oque;
    if (t) { t.placeholder = sg ? T.dicaS : T.dica; t.removeAttribute('aria-invalid'); }
    if (er) er.textContent = '';
  }
  /* O recado do pé (falha de envio, print que não abriu, relato copiado) e o "copiar o relato" moram na mesma faixa. */
  function fala(texto, tom) {
    var m = dlg.querySelector('#brz-av-msg'); if (!m) return;
    var w = m.parentNode; w.hidden = !texto; if (tom) w.setAttribute('data-tom', tom); else w.removeAttribute('data-tom');
    m.textContent = texto || '';
  }
  function desenha(feito) {
    dlg.classList.toggle('brz-av-feito', !!feito);
    if (feito) {
      var sf = feito.tipo === 'sugestao';
      dlg.innerHTML = '<form method="dialog"><h2 id="brz-av-tit">' + esc(sf ? T.recebidoS : T.recebido) + '</h2><p class="brz-av-fim" role="status">' +
        esc(sf ? T.okS : T.ok) + (feito.responde && window.brzResposta ? ' ' + esc(T.aqui.replace('{no}', window.brzResposta.no)) : '') +
        '</p><div class="brz-av-pe"><button type="button" class="brz-av-pri" data-av-fecha>' + T.fechar + '</button></div></form>';
      dlg.querySelector('[data-av-fecha]').focus();
      return;
    }
    var sg = tipo === 'sugestao';
    var X = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
    var CLIPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5l-8.6 8.6a5 5 0 0 1-7-7l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l8-8"/></svg>';
    var MIRA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/></svg>';
    var TIT = '<h2 id="brz-av-tit">' + esc(T.tit) + '</h2>', BX = '<button type="button" class="brz-av-x" data-av-fecha aria-label="' + esc(T.fechar) + '">' + X + '</button>';
    var ROT = '<label for="brz-av-texto" id="brz-av-rot">' + esc(sg ? T.oqueS : T.oque) + '</label><p class="brz-av-erro" id="brz-av-erro" role="alert"></p>';
    var TXT = '<textarea aria-describedby="brz-av-erro" id="brz-av-texto" rows="' + (TOQUE ? 3 : 5) + '" maxlength="2000" placeholder="' + esc(sg ? T.dicaS : T.dica) + '"></textarea>';
    var PRINT = '<div class="brz-av-print">' + (print ? '<img src="' + print.url + '" alt="' + esc(T.escolhido) + '">' : '') +
      '<button type="button" data-av-print>' + CLIPE + esc(print ? T.troca : T.escolhe) + '</button>' + (SEM_TELA ? '' : '<button type="button" data-av-tela>' + MIRA + esc(T.tela) + '</button>') +
      (print ? '<button type="button" data-av-tira>' + esc(T.tira) + '</button>' : '') + '<input type="file" accept="image/*" id="brz-av-arq" hidden></div>';
    var ROBO = '<div class="brz-av-oculto" aria-hidden="true"><label for="brz-av-sitio">' + esc(T.robo) + '</label><input id="brz-av-sitio" name="sitio" tabindex="-1" autocomplete="off"></div>';
    var MSG = '<div class="brz-av-aviso" hidden><p class="brz-av-msg" id="brz-av-msg" role="alert"></p><button type="button" class="brz-av-link" data-av-copia hidden>' + esc(T.copiar) + '</button></div>';
    var CANC = '<button type="button" class="brz-av-sec" data-av-fecha>' + esc(T.cancelar) + '</button>', ENVIA = '<button type="submit" class="brz-av-pri">' + esc(T.mandar) + '</button>';
    dlg.innerHTML = '<form novalidate><div class="brz-av-cab">' + TIT + BX + '</div>' +
      '<p class="brz-av-quero"><label for="brz-av-tipo">' + esc(T.quero) + '</label><select id="brz-av-tipo"><option value="problema"' + (sg ? '' : ' selected') + '>' + esc(T.opP) + '</option><option value="sugestao"' + (sg ? ' selected' : '') + '>' + esc(T.opS) + '</option></select></p>' +
      '<div class="brz-av-campo">' + ROT + TXT + PRINT + '</div>' + ROBO +
      '<div class="brz-av-pe">' + MSG + CANC + ENVIA + '</div></form>';
    var t = dlg.querySelector('#brz-av-texto'); t.value = rascunho; t.focus();
    if (window.brzResposta) window.brzResposta.lista(dlg.querySelector('form'));
  }
  function abre() {
    ctx = junta(); print = null; rascunho = ''; tipo = 'problema';
    if (!dlg) monta();
    desenha();
    mostra();
    dlg.querySelector('#brz-av-texto').focus();
  }
  function mostra() { if (TOQUE) medeTela(); if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', ''); }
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
    img.onerror = function () { fala(T.printRuim, 'erro'); };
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
    var diz = function (ok) { fala(ok ? T.copiado : T.naoCopiado, ok ? '' : 'erro'); };
    var aMao = function () {
      var x = document.createElement('textarea'); x.value = txt; x.setAttribute('readonly', ''); x.style.position = 'fixed'; x.style.opacity = '0';
      dlg.appendChild(x); x.select(); var ok = false; try { ok = document.execCommand('copy'); } catch {} x.remove(); diz(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { diz(true); }, aMao); else aMao();
  }
  function manda() {
    var t = dlg.querySelector('#brz-av-texto'), m = dlg.querySelector('#brz-av-msg'), b = dlg.querySelector('.brz-av-pri'), cp = dlg.querySelector('[data-av-copia]');
    var er = dlg.querySelector('#brz-av-erro');
    fala(''); er.textContent = ''; t.removeAttribute('aria-invalid');
    if (!t.value.trim()) { er.textContent = tipo === 'sugestao' ? T.vazioS : T.vazio; t.setAttribute('aria-invalid', 'true'); t.focus(); return; }
    b.disabled = true; b.textContent = T.mandando;
    var corpo = { texto: t.value, tela: ctx.tela, endereco: ctx.endereco, aparelho: ctx.aparelho, contexto: Object.assign({}, ctx.mais || {}, ctx.contexto, { tipo: tipo }), erros: ctx.erros, sitio: dlg.querySelector('#brz-av-sitio').value };
    if (print) corpo.print = print.b64;
    var falha = function (msg) {
      fala(/^(O aviso|The report|La segnalazione|Não foi|It was not|Non è stato)/.test(msg) ? msg : T.naoFoi + msg, 'erro');
      cp.hidden = false; b.disabled = false; b.textContent = T.mandar;
    };
    f0Seguro(API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (c) { return { r: r, c: c }; }); })
      .then(function (x) {
        if (!x.r.ok || !x.c || x.c.ok === false) return falha(x.c && x.c.erro && L === 'pt' ? x.c.erro : T.semServ);
        var tp = tipo; rascunho = ''; print = null; desenha({ tipo: tp, responde: x.c.responde === true });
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
      if (res === 'falhou') fala(T.telaFalhou, 'erro');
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
