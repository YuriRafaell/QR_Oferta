const PRODUCTS = [
  { id:'p03', name:'Hambúrguer Bovino Seara 400g',      category:'Carnes',      corredor:1, price:18.99, discount:0.40 },
  { id:'p05', name:'Frango Inteiro Sadia 2kg',           category:'Carnes',      corredor:1, price:28.90, discount:0.40 },
  { id:'p12', name:'Leite Integral Itambé 1L',           category:'Laticínios',  corredor:3, price:5.99,  discount:0.40 },
  { id:'p17', name:'Queijo Mussarela Presidente 400g',   category:'Laticínios',  corredor:3, price:38.90, discount:0.40 },
  { id:'p21', name:'Arroz Camil 5kg',                    category:'Mercearia',   corredor:4, price:24.90, discount:0.30 },
  { id:'p27', name:'Feijão Carioca Camil 1kg',           category:'Mercearia',   corredor:4, price:9.90,  discount:0.30 },
  { id:'p07', name:'Maionese Hellmanns 500g',            category:'Condimentos', corredor:2, price:14.90, discount:0.40 },
  { id:'p44', name:'Café Pilão 500g',                    category:'Bebidas',     corredor:2, price:22.90, discount:0.40 },
  { id:'p33', name:'Shampoo Pantene 400ml',              category:'Higiene',     corredor:5, price:19.90, discount:0.40 },
  { id:'p38', name:'Sabão em Pó OMO 1kg',               category:'Limpeza',     corredor:6, price:29.90, discount:0.35 },
]
const WEIGHTS = [3, 2, 2, 1, 2, 1, 2, 2, 1, 1]
const W_TOTAL = WEIGHTS.reduce((a, b) => a + b, 0)

// Deterministic seeded RNG (mulberry32) so data stays consistent between renders
function seededRng(seed) {
  let s = seed >>> 0
  return () => {
    s = Math.imul(s ^ (s >>> 15), s | 1)
    s ^= s + Math.imul(s ^ (s >>> 7), s | 61)
    return ((s ^ (s >>> 14)) >>> 0) / 0xffffffff
  }
}

function pickProduct(rng) {
  let r = rng() * W_TOTAL
  for (let i = 0; i < WEIGHTS.length; i++) {
    r -= WEIGHTS[i]
    if (r <= 0) return PRODUCTS[i]
  }
  return PRODUCTS[0]
}

const RUPTURAS_BASE = [
  { produto_buscado:'Hambúrguer Friboi 400g',      brand_desejada:'Friboi',    corredor:1, contagem:8,  resolvida:false },
  { produto_buscado:'Leite Desnatado Parmalat 1L', brand_desejada:'Parmalat',  corredor:3, contagem:5,  resolvida:false },
  { produto_buscado:'Feijão Preto Camil 1kg',      brand_desejada:'Camil',     corredor:4, contagem:12, resolvida:false },
  { produto_buscado:'Iogurte Natural Danone 170g', brand_desejada:'Danone',    corredor:3, contagem:4,  resolvida:true  },
  { produto_buscado:'Pão de Forma Wickbold 500g',  brand_desejada:'Wickbold',  corredor:6, contagem:7,  resolvida:false },
]

export function generateMockData(period) {
  const nDays = period === 'hoje' ? 1 : period === 'semana' ? 7 : 30
  const now   = new Date()
  const rng   = seededRng(nDays * 999)
  const revenue = []

  for (let d = nDays - 1; d >= 0; d--) {
    const date = new Date(now)
    date.setDate(date.getDate() - d)
    const dow   = date.getDay()
    const base  = (dow === 5 || dow === 6) ? 6 : (dow === 0) ? 4 : 3
    const count = base + Math.floor(rng() * 3)

    for (let s = 0; s < count; s++) {
      const p         = pickProduct(rng)
      const pricePaid = p.price * (1 - p.discount)
      const hour      = 8 + Math.floor(rng() * 12)
      const minute    = Math.floor(rng() * 60)
      const saleDate  = new Date(date)
      saleDate.setHours(hour, minute, 0, 0)

      revenue.push({
        id:            `mock-${d}-${s}`,
        product_id:    p.id,
        product_name:  p.name,
        category:      p.category,
        corredor:      p.corredor,
        price_original: p.price,
        price_paid:    pricePaid,
        discount_given: p.price - pricePaid,
        commission_due: pricePaid * 0.03,
        validated_by:  `caixa-0${Math.floor(rng() * 3) + 1}`,
        store_id:      'nordestao-001',
        period_month:  date.toISOString().slice(0, 7),
        created_at:    saleDate.toISOString(),
      })
    }
  }

  // Events: 3 per sale + some not_found
  const events = []
  revenue.forEach(r => {
    events.push({ event_type:'qr_scan',          corredor:r.corredor, product_name:null,          created_at:r.created_at })
    events.push({ event_type:'product_view',     corredor:r.corredor, product_name:r.product_name, created_at:r.created_at })
    events.push({ event_type:'coupon_generated', corredor:r.corredor, product_name:r.product_name, created_at:r.created_at })
  })
  const notFoundCount = Math.floor(revenue.length * 0.25)
  for (let i = 0; i < notFoundCount; i++) {
    const base = RUPTURAS_BASE[i % RUPTURAS_BASE.length]
    events.push({
      event_type:     'product_not_found',
      corredor:       base.corredor,
      produto_buscado: base.produto_buscado,
      created_at:     revenue[Math.floor(rng() * revenue.length)]?.created_at || now.toISOString(),
    })
  }

  const rupturas = RUPTURAS_BASE.map((r, i) => ({
    ...r,
    id:         `mock-rup-${i}`,
    store_id:   'nordestao-001',
    created_at: new Date(Date.now() - i * 3600000 * 2).toISOString(),
  }))

  const totalSales = revenue.reduce((s, r) => s + r.price_paid,    0)
  const totalDisc  = revenue.reduce((s, r) => s + r.discount_given, 0)
  const totalComm  = revenue.reduce((s, r) => s + r.commission_due, 0)

  const billing = {
    store_id:       'nordestao-001',
    period_month:   now.toISOString().slice(0, 7),
    subscription_fee: 299.90,
    total_sales:    totalSales,
    total_discounts: totalDisc,
    sales_count:    revenue.length,
    commission_due: totalComm,
    total_due:      299.90 + totalComm,
    status:         'open',
  }

  return { revenue, events, rupturas, billing }
}
