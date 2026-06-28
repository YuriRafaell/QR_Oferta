import { products as P0, stock as S0, esteiras as E0 } from '../data/mock.js'

export const CORRIDOR_LABELS = {
  1: 'Padaria',
  2: 'Carnes & Frios',
  3: 'Laticínios',
  4: 'Mercearia',
  5: 'Hortifruti',
  6: 'Bebidas',
}

// Catálogo em memória — começa com mock, substituído pelo Supabase ao carregar
let _products = P0
let _stock    = S0
let _esteiras = E0

/**
 * Substituí o catálogo local com dados vindos do Supabase (ou outro source).
 * Chamado uma vez no App.jsx após loadCatalog() resolver.
 */
export function initCatalog({ products, stock, esteiras }) {
  _products = products
  _stock    = stock
  _esteiras = esteiras
}

const EXPIRY_THRESHOLD_DAYS = 7

function getDaysUntilExpiry(dateStr) {
  const expiry = new Date(dateStr)
  const today  = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
}

function discountForDaysLeft(daysLeft) {
  if (daysLeft <= 1) return 50
  if (daysLeft <= 2) return 40
  if (daysLeft <= 3) return 30
  if (daysLeft <= 5) return 20
  if (daysLeft <= 7) return 15
  return 0
}

function enrich(product) {
  const s        = _stock.find(x => x.product_id === product.id)
  const esteira  = _esteiras.find(e => e.id === product.esteira_id)
  const daysLeft = s ? getDaysUntilExpiry(s.expiration_date) : 999
  const discount = discountForDaysLeft(daysLeft)
  return {
    ...product,
    stock:        s,
    esteira,
    daysLeft,
    discount,
    isNearExpiry: daysLeft <= EXPIRY_THRESHOLD_DAYS,
    inStock:      s ? s.quantity > 0 : false,
  }
}

function normalize(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .trim()
}

function matchesQuery(product, query) {
  const q     = normalize(query)
  const words = q.split(/\s+/).filter(w => w.length > 2)
  if (words.length === 0) return false

  const name     = normalize(product.name)
  const keywords = (product.keywords || []).map(normalize)

  return words.some(word =>
    name.includes(word) || keywords.some(k => k.includes(word) || word.includes(k))
  )
}

export function getAllCorridors() {
  return [...new Set(_stock.map(s => s.corredor))].sort((a, b) => a - b)
}

export function searchProducts(query) {
  if (!query || query.trim().length < 2) return []
  return _products.map(enrich).filter(p => p.inStock && matchesQuery(p, query))
}

export function getProductsByCorridor(corridorNum) {
  const n = parseInt(corridorNum)
  return _products
    .map(enrich)
    .filter(p => p.inStock && p.stock?.corredor === n)
}

export function getRecommendations(corredor, produtoBuscado) {
  const available = _products.map(enrich).filter(p => p.inStock)

  if (!produtoBuscado) {
    const nearExpiry = available
      .filter(p => p.isNearExpiry)
      .sort((a, b) => b.discount - a.discount)
      .slice(0, 3)
    return {
      context:       { corredor: parseInt(corredor), produtoBuscado: null, esteira: null },
      similar:       [],
      complementary: [],
      nearExpiry,
    }
  }

  const matching = available.filter(p => matchesQuery(p, produtoBuscado))
  const similar  = matching.slice(0, 5)
  const usedIds  = new Set(similar.map(p => p.id))

  const esteiraIds    = [...new Set(matching.map(p => p.esteira_id).filter(Boolean))]
  const complementary = esteiraIds.length > 0
    ? available
        .filter(p => esteiraIds.includes(p.esteira_id) && !usedIds.has(p.id))
        .slice(0, 4)
    : []

  const nearExpiry = available
    .filter(p => p.isNearExpiry && !usedIds.has(p.id))
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 3)

  return {
    context: {
      corredor:      parseInt(corredor),
      produtoBuscado,
      esteira:       esteiraIds.length > 0 ? _esteiras.find(e => e.id === esteiraIds[0]) : null,
    },
    similar,
    complementary,
    nearExpiry,
  }
}
