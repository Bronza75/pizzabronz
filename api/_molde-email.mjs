// O desenho dos e-mails, um só para todos os sites (Bronza, 29/12/2026): convite, código, resultado e nova senha.
// Este arquivo é igual em todos os repositórios; mudar aqui é mudar lá (vault "20 - Dev/Padrões comuns/Sites - e-mails").
// O que é de cada site (logo, cor, símbolo, botão) vem em `marca`; o que é de cada e-mail, em `m`.
// O cartão leva o símbolo que a marca já tem, ou nada. O logo traz contorno branco, para se ler no modo escuro.

/**
 * @typedef {{ src: string, largura: number, altura?: number, alt?: string }} Imagem
 * @typedef {string | { href: string, texto: string }} Pedaco
 * @typedef {object} Marca
 * @property {Imagem} logo
 * @property {string} fundo Cor do cartão.
 * @property {string} [texto] Cor da primeira linha do cartão.
 * @property {string} cor Cor do nome, na segunda linha.
 * @property {string} [letra] Letra só do nome.
 * @property {string} [letraTitulo] Letra do cartão inteiro.
 * @property {string} [letraCorpo] Letra do e-mail inteiro.
 * @property {number} [tamanho] Tamanho do título do cartão, em px.
 * @property {string} [simbolo] Imagem de 250 x 190 debaixo do título.
 * @property {string} [foto] Imagem que ocupa a largura do cartão, no pé dele.
 * @property {{ fundo: string, letra: string, fio?: string }} botao
 * @typedef {object} Email
 * @property {string} [lingua]
 * @property {string} pre O que a caixa de entrada mostra ao lado do assunto.
 * @property {string} sobre Primeira linha do cartão.
 * @property {string} nome Segunda linha do cartão.
 * @property {string} [abaixo] Linha pequena no fim do cartão.
 * @property {string} ola
 * @property {string} corpo Em corpo e paragrafos, **assim** sai em negrito.
 * @property {string} [prazo]
 * @property {string} [meio] HTML pronto, entre o texto e o botão.
 * @property {{ texto: string, url: string }} [botao]
 * @property {string} [depois] Linha entre o botão e o código.
 * @property {string} [codigo] Seis números, mostrados em 3 + 3.
 * @property {string} [fim] HTML pronto, depois do botão ou do código.
 * @property {string[]} [paragrafos]
 * @property {(string | Pedaco[])[]} [pe] Linhas pequenas do fim; link vai em { href, texto }.
 */

const TROCA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
/** @param {unknown} s */
export const escapa = s => String(s).replace(/[&<>"']/g, c => TROCA[/** @type {keyof typeof TROCA} */ (c)])
// "e-mail" não se parte no fim da linha
/** @param {string} s */
const texto = s => escapa(s).replace(/e-mail/g, 'e&#8209;mail')
/** @param {string} s */
const negrito = s => texto(s).replace(/\*\*(.+?)\*\*/g, '<b style="white-space:nowrap">$1</b>')

/**
 * O HTML inteiro do e-mail.
 * @param {Marca} marca
 * @param {Email} m
 * @returns {string}
 */
export function moldeDeEmail(marca, m) {
  const { logo, botao, simbolo, foto } = marca
  /** @param {Imagem} i */
  const img = i => `<img src="${escapa(i.src)}" width="${i.largura}"${i.altura ? ` height="${i.altura}"` : ''} alt="${escapa(i.alt || '')}" style="display:block;margin:0 auto;border:0;max-width:100%;height:auto">`
  const p = (/** @type {string} */ html, estilo = '') => `<p style="margin:0 0 16px${estilo}">${html}</p>`
  const pedaco = (/** @type {Pedaco} */ x) => (typeof x === 'string' ? texto(x) : `<a href="${escapa(x.href)}" style="color:#66707b;text-decoration:underline">${texto(x.texto)}</a>`)
  const nome = marca.letra ? `;font-family:${marca.letra};font-size:27px` : ''
  const titulo = `<div style="font-size:${marca.tamanho || 23}px;line-height:1.2;font-weight:700${marca.texto ? `;color:${marca.texto}` : ''}${marca.letraTitulo ? `;font-family:${marca.letraTitulo}` : ''}">` +
    `${escapa(m.sobre)}<br><span style="color:${marca.cor}${nome}">${escapa(m.nome)}</span></div>` +
    (m.abaixo ? `<div style="padding-top:8px;font-size:14px${marca.texto ? `;color:${marca.texto}` : ''}">${escapa(m.abaixo)}</div>` : '')
  const desenho = foto
    ? `<div style="padding-top:18px"><img src="${escapa(foto)}" width="416" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:0 0 14px 14px"></div>`
    : simbolo ? `<div style="padding-top:8px">${img({ src: simbolo, largura: 250, altura: 190 })}</div>` : ''
  const respiro = foto ? '22px 0 0' : simbolo ? '18px 16px 0' : '22px 16px'
  const entrar = m.botao
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px auto 24px"><tr><td align="center" bgcolor="${botao.fundo}" style="background:${botao.fundo};border-radius:8px${botao.fio ? `;border:1px solid ${botao.fio}` : ''}">` +
      `<a href="${escapa(m.botao.url)}" style="display:inline-block;padding:14px ${m.botao.texto.length > 10 ? 28 : 56}px;color:${botao.letra};font-size:16px;font-weight:700;text-decoration:none">${escapa(m.botao.texto)}</a></td></tr></table>`
    : ''
  // Os seis números ficam seguidos no HTML, com o respiro no estilo: quem copia leva o código sem espaço.
  const codigo = m.codigo
    ? `<p style="margin:4px 0 20px;padding-left:4px;text-align:center;font-size:36px;line-height:44px;font-weight:700;letter-spacing:4px;white-space:nowrap">${escapa(m.codigo.slice(0, 3))}<span style="padding-left:12px">${escapa(m.codigo.slice(3))}</span></p>`
    : ''
  return `<!doctype html><html lang="${m.lingua || 'pt-BR'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>` +
    '<body style="margin:0;background:#f6f7f9">' +
    `<div style="display:none;max-height:0;overflow:hidden">${escapa(m.pre)}</div>` +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7f9"><tr><td align="center" style="padding:16px 8px">' +
    `<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="margin:0 auto;max-width:440px;background:#ffffff;border:1px solid #e3e7ec;font-family:${marca.letraCorpo || 'Arial,Helvetica,sans-serif'};color:#14181d;font-size:15px;line-height:1.55">` +
    `<tr><td align="center" style="padding:16px 12px 12px">${img(logo)}</td></tr>` +
    `<tr><td style="padding:0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${marca.fundo}" style="background:${marca.fundo};border-radius:14px;padding:${respiro}">${titulo}${desenho}</td></tr></table></td></tr>` +
    `<tr><td align="center" style="padding:22px 26px 6px;text-align:center">${p(texto(m.ola), ';font-weight:700;font-size:17px')}${p(negrito(m.corpo))}${m.prazo ? p(texto(m.prazo)) : ''}${m.meio || ''}` +
    `${entrar}${m.depois ? p(texto(m.depois)) : ''}${codigo}${m.fim || ''}${(m.paragrafos || []).map(x => p(negrito(x))).join('')}` +
    `<div style="border-top:1px solid #e3e7ec;margin-top:24px;padding:12px 0;font-size:12px;color:#66707b;text-align:center">${(m.pe || []).map(l => p((typeof l === 'string' ? [l] : l).map(pedaco).join(''))).join('')}</div>` +
    '</td></tr></table></td></tr></table></body></html>'
}
