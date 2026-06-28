import { callN8n, isConfigured } from './n8n.js'
import { products } from '../data/mock.js'

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const rand = n => Array.from({ length: n }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('')

// Código do cliente: 6 dígitos alfanuméricos (estilo PNR), único por cliente
export function generateCustomerCode() {
  return rand(6)
}

// Código legado de produto (usado na validação do totem)
export function generateCouponCode(productId) {
  const num = productId.replace(/\D/g, '').padStart(2, '0')
  return `QR${num}-${rand(4)}`
}

// Gera código determinístico a partir do UUID do usuário (para usuários sem código salvo)
// Código diário: muda todo dia às 00:00, derivado do código base + data
export function getDailyCode(baseCode) {
  const date = new Date().toISOString().split('T')[0] // 'YYYY-MM-DD'
  const seed = (baseCode || '') + date
  let h = 0x811c9dc5 >>> 0
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return Array.from({ length: 6 }, (_, i) => {
    h ^= (i * 0x9e3779b9) >>> 0
    h = Math.imul(h, 0x01000193) >>> 0
    return CHARS[h % CHARS.length]
  }).join('')
}

export function customerCodeFromId(userId) {
  const clean = userId.replace(/-/g, '')
  return Array.from({ length: 6 }, (_, i) => {
    const byte = parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0
    return CHARS[byte % CHARS.length]
  }).join('')
}

export function decodeProductFromCode(code) {
  const match = code.trim().toUpperCase().match(/^QR(\d{2})-[A-Z0-9]{4}$/)
  if (!match) return null
  return products.find(p => p.id === `p${match[1]}`) || null
}

export function isValidCodeFormat(code) {
  return /^QR\d{2}-[A-Z0-9]{4}$/i.test(code.trim())
}

/**
 * Valida cupom via n8n (que consulta o Supabase).
 * Se n8n não estiver configurado, decodifica localmente pelo código.
 *
 * Resposta do n8n esperada:
 *   { valid: true,  product: {...}, discount: 40 }
 *   { valid: false, reason: 'not_found' | 'used' | 'expired' }
 */
export async function validateCoupon(code) {
  const normalized = code.trim().toUpperCase()

  if (!isValidCodeFormat(normalized)) {
    return { valid: false, reason: 'invalid_format' }
  }

  if (isConfigured) {
    const result = await callN8n({ event_type: 'validate_coupon', code: normalized })
    if (result) return result
    // Se n8n falhar, cai no fallback local
  }

  // Fallback: decodificação local (sem Supabase)
  const product = decodeProductFromCode(normalized)
  if (!product) return { valid: false, reason: 'not_found' }
  return { valid: true, product, discount: product.discount ?? 0, local: true }
}
