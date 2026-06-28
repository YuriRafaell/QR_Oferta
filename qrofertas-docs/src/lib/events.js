import { supabase } from './supabase.js'
import { sendEvent } from './n8n.js'

// Eventos que passam pelo n8n (automações de cupom/venda)
const N8N_EVENTS = new Set([
  'product_request',
  'coupon_generated',
  'purchase_confirmed',
  'validate_coupon',
])

function generateSessionId() {
  const stored = sessionStorage.getItem('qr_session_id')
  if (stored) return stored
  const id = 'sess_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)
  sessionStorage.setItem('qr_session_id', id)
  return id
}

export const SESSION_ID = generateSessionId()

/**
 * Registra um evento de comportamento do cliente.
 *
 * event_type:
 *   qr_scan             → QR escaneado / app aberto no corredor
 *   product_view        → produto aberto
 *   product_request     → produto não encontrado registrado
 *   coupon_generated    → cupom gerado
 *   coupon_used         → cliente confirmou que pegou o produto
 *   purchase_confirmed  → venda confirmada no totem
 */
export function logEvent({
  event_type,
  customer_id     = null,
  product_id      = null,
  product_name    = null,
  category        = null,
  corredor        = null,
  coupon_code     = null,
  produto_buscado = null,
  metadata        = null,
}) {
  const payload = {
    session_id:     SESSION_ID,
    event_type,
    customer_id,
    product_id,
    product_name,
    category,
    corredor:       corredor !== null ? parseInt(corredor) : null,
    coupon_code,
    produto_buscado,
    metadata,
    created_at:     new Date().toISOString(),
  }

  // n8n: automações de cupom e venda
  if (N8N_EVENTS.has(event_type)) {
    sendEvent(payload)
  }

  // Supabase direto: todos os eventos de comportamento
  supabase.from('events').insert(payload).then(() => {})
}
