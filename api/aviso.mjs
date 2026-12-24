// Avisar um problema (padrão comum dos sites, 21/12/2026; vault "20 - Dev/Padrões comuns/Sites - avisar um problema").
// O "Problema ou sugestão" do pé e o "Problema ou sugestão" dos ajustes abrem a janela de aviso.js (raiz), que manda aqui
// o texto, a tela, o aparelho, os últimos erros e as entradas e o resultado da calculadora (window.brzAvisoMais no
// index.html). Nada da área pessoal vai junto. A regra inteira mora em _aviso-lib.mjs (a mesma em todos os sites; o
// "_" deixa o arquivo fora das funções da Vercel): grava em brztt.avisos com site = pizzabronz.com (as variáveis do
// Supabase do registro de visitas) e manda e-mail com o print pelo Brevo (BREVO_API_KEY, BREVO_REMETENTE) ao
// AVISO_PARA; sem elas, só grava. AVISO com "desligado" para tudo. Teste: node --test scripts/aviso-teste.mjs
import { recebeAviso } from './_aviso-lib.mjs';

export default async function aviso(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  let corpo = req.body;
  if (typeof corpo === 'string') {
    try { corpo = JSON.parse(corpo); } catch { corpo = null; }
  }
  const r = await recebeAviso({ headers: req.headers, corpo, site: 'pizzabronz.com', marca: 'Pizzabronz' });
  return res.status(r.status).json(r.corpo);
}
