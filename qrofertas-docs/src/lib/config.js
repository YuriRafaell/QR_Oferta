// ── n8n ──────────────────────────────────────────────────────────────────────
// URLs públicas de webhook — sem credenciais, o UUID é o único fator de acesso
export const N8N_WEBHOOK_CUPOM = import.meta.env.VITE_N8N_WEBHOOK_CUPOM || ''
export const N8N_WEBHOOK_VENDA = import.meta.env.VITE_N8N_WEBHOOK_VENDA || ''

// ── Supabase ─────────────────────────────────────────────────────────────────
// Lidas de variáveis de ambiente — nunca escreva os valores aqui diretamente.
// Em desenvolvimento: crie um arquivo .env.local (nunca commitado no git).
// Em produção (HostGator): configure no painel de deploy ou no script de build.
//
// IMPORTANTE: a anon key é pública por design (proteção = RLS no Supabase).
// O que NÃO deve ser exposto: service_role key — essa fica só no n8n/servidor.
export const SUPABASE_URL      = import.meta.env.VITE_SUPABASE_URL
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

// Falha em runtime se as variáveis estiverem faltando
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    '[QR Ofertas] Variáveis de ambiente do Supabase não configuradas.\n' +
    'Crie um arquivo .env.local com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.'
  )
}
