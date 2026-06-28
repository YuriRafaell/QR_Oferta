import { N8N_WEBHOOK_CUPOM, N8N_WEBHOOK_VENDA } from './config.js'

// Eventos que vão para o webhook de CUPOM (fire and forget)
const CUPOM_EVENTS = ['coupon_generated', 'product_request']

// Eventos que vão para o webhook de VENDA (aguarda resposta)
const VENDA_EVENTS = ['validate_coupon', 'purchase_confirmed']

// Eventos de autenticação (aguardam resposta)
const AUTH_EVENTS = ['customer_register', 'customer_login']

function urlFor(event_type) {
  if (AUTH_EVENTS.includes(event_type))  return N8N_WEBHOOK_VENDA  // ou crie um 3º webhook para auth
  if (VENDA_EVENTS.includes(event_type)) return N8N_WEBHOOK_VENDA
  if (CUPOM_EVENTS.includes(event_type)) return N8N_WEBHOOK_CUPOM
  return null
}

// Fire-and-forget: cupom_generated, product_request
export function sendEvent(payload) {
  const url = urlFor(payload.event_type)
  if (!url) return // evento de analytics — não envia

  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(err => console.warn('[n8n]', err))
}

// Aguarda resposta: validate_coupon, purchase_confirmed
export async function callN8n(payload) {
  const url = urlFor(payload.event_type)
  if (!url) return null

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return res.json()
}

export const isConfigured = !!(N8N_WEBHOOK_CUPOM && N8N_WEBHOOK_VENDA)
