// Sessão da conta própria do Claude, para conferir "Minhas receitas" no ar (pedido do Bronza, 22/12/2026).
// A chave deste site fica em CLAUDE_CHAVE na Vercel; apagar a variável e publicar de novo corta o acesso.
import { timingSafeEqual } from 'node:crypto'

const EMAIL = 'claude@pratoexato.app'

function confere(dada, certa) {
  const a = Buffer.from(String(dada || '')), b = Buffer.from(String(certa || ''))
  return b.length >= 32 && a.length === b.length && timingSafeEqual(a, b)
}

export default async function handler(req, res) {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: chave, CLAUDE_CHAVE } = process.env
  if (req.method !== 'POST' || !confere(req.headers['x-claude-chave'], CLAUDE_CHAVE) || !url || !chave) return res.status(404).end()
  const pede = (caminho, corpo) => fetch(url + '/auth/v1/' + caminho, {
    method: 'POST',
    headers: { apikey: chave, ...(chave.startsWith('eyJ') ? { authorization: 'Bearer ' + chave } : {}), 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
  })
  await pede('admin/users', { email: EMAIL, email_confirm: true }) // já existindo, segue
  const link = await (await pede('admin/generate_link', { type: 'magiclink', email: EMAIL })).json()
  const sessao = await pede('verify', { type: 'magiclink', token_hash: link.hashed_token })
  if (!sessao.ok) return res.status(500).end()
  res.setHeader('cache-control', 'no-store')
  return res.status(200).json(await sessao.json())
}
