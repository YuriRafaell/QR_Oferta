import { supabase } from './supabase.js'
import { products as mockProducts, stock as mockStock, esteiras as mockEsteiras } from '../data/mock.js'

export const MOCK_CATALOG = {
  products: mockProducts,
  stock:    mockStock,
  esteiras: mockEsteiras,
  source:   'mock',
}

/**
 * Tenta carregar o catálogo do Supabase.
 * Se as tabelas estiverem vazias ou inacessíveis, usa o mock local.
 *
 * Fluxo de produção:
 *   ERP do cliente → n8n (sync periódico) → tabelas Supabase → este função
 *
 * Retorna: { products, stock, esteiras, source: 'supabase' | 'mock' }
 */
export async function loadCatalog() {
  try {
    const [prodRes, stockRes, esteiraRes] = await Promise.all([
      supabase.from('products').select('*'),
      supabase.from('stock').select('*'),
      supabase.from('esteiras').select('*'),
    ])

    if (prodRes.error || !prodRes.data?.length) {
      return MOCK_CATALOG
    }

    const products = prodRes.data.map(r => ({
      id:         r.sku,
      name:       r.name,
      category:   r.category,
      esteira_id: r.esteira_id,
      price:      parseFloat(r.price),
      image:      r.image_emoji || '📦',
      keywords:   Array.isArray(r.keywords)
                    ? r.keywords
                    : (r.keywords || '').split(',').map(k => k.trim()).filter(Boolean),
    }))

    const stock = (stockRes.data || []).map(r => ({
      product_id:      r.sku,
      corredor:        r.corredor,
      quantity:        r.quantity,
      expiration_date: r.expiration_date,
    }))

    const esteiras = (esteiraRes.data || []).map(r => ({
      id:   r.id,
      name: r.name,
      slug: r.slug,
    }))

    return { products, stock, esteiras, source: 'supabase' }
  } catch {
    return MOCK_CATALOG
  }
}
