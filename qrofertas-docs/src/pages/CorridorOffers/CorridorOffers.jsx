import { useState } from 'react'
import ProductCard from '../../components/ProductCard/ProductCard.jsx'
import { getAllCorridors, getProductsByCorridor, CORRIDOR_LABELS } from '../../lib/recommendations.js'
import { useDragScroll } from '../../hooks/useDragScroll.js'
import styles from './CorridorOffers.module.css'

export default function CorridorOffers({
  initialCorredor, customer, cart, onAddToCart, onRemoveFromCart, onSelectProduct, onBack
}) {
  const [activeCorredor, setActiveCorredor]     = useState(parseInt(initialCorredor) || 1)
  const [activeCategory,  setActiveCategory]    = useState('Todos')

  const promoRef    = useDragScroll()
  const tabsRef     = useDragScroll()
  const categoryRef = useDragScroll()

  const scannedCorredor = parseInt(initialCorredor) || null
  const corridors       = getAllCorridors()
  const allProducts     = getProductsByCorridor(activeCorredor)
  const promos          = allProducts.filter(p => p.discount >= 20).sort((a, b) => b.discount - a.discount)

  const categories = ['Todos', ...new Set(allProducts.map(p => p.category).filter(Boolean))]
  const filtered   = activeCategory === 'Todos'
    ? allProducts
    : allProducts.filter(p => p.category === activeCategory)

  const cartIds = new Set((cart || []).map(i => i.product.id))

  const firstName = customer?.name?.split(' ')[0]

  return (
    <div className={styles.page}>

      {/* ── Top bar ── */}
      <header className={styles.topBar}>
        <button className={styles.back} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M13 4L7 10L13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
        <div className={styles.topCenter}>
          <p className={styles.storeName}>Nordestão</p>
          <p className={styles.locationLine}>
            {scannedCorredor
              ? `Corredor ${scannedCorredor} · ${CORRIDOR_LABELS[scannedCorredor] || 'Ofertas'}`
              : firstName ? `Olá, ${firstName}` : 'Ver ofertas'}
          </p>
        </div>
        <div className={styles.topRight} />
      </header>

      {/* ── Corridor number tabs ── */}
      <div className={styles.corridorTabsWrap} ref={tabsRef}>
        <div className={styles.corridorTabs}>
          {corridors.map(c => (
            <button
              key={c}
              className={`${styles.cTab} ${c === activeCorredor ? styles.cTabActive : ''}`}
              onClick={() => { setActiveCorredor(c); setActiveCategory('Todos') }}
            >
              <span className={styles.cTabNum}>{c}</span>
              <span className={styles.cTabLabel}>{CORRIDOR_LABELS[c] || `C.${c}`}</span>
              {c === scannedCorredor && <span className={styles.cTabDot} />}
            </button>
          ))}
        </div>
      </div>

      {/* ── Promoções — horizontal scroll ── */}
      {promos.length > 0 && (
        <section className={styles.promoSection}>
          <p className={styles.promoTitle}>Maiores descontos</p>
          <div className={styles.promoScroll} ref={promoRef}>
            {promos.map(p => (
              <ProductCard
                key={p.id}
                product={p}
                variant="promo"
                inCart={cartIds.has(p.id)}
                onAdd={onAddToCart}
                onRemove={onRemoveFromCart}
                onClick={onSelectProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── Category filter pills ── */}
      {categories.length > 2 && (
        <div className={styles.categoryWrap}>
          <div className={styles.categoryPills} ref={categoryRef}>
            {categories.map(cat => (
              <button
                key={cat}
                className={`${styles.catPill} ${cat === activeCategory ? styles.catPillActive : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Section title ── */}
      <div className={styles.gridHeader}>
        <p className={styles.sectionTitle}>
          {activeCategory === 'Todos'
            ? `${activeCorredor} · ${CORRIDOR_LABELS[activeCorredor] || 'Corredor'}`
            : activeCategory}
        </p>
        <span className={styles.gridCount}>{filtered.length} itens</span>
      </div>

      {/* ── Product grid ── */}
      {filtered.length > 0 ? (
        <div className={styles.productGrid}>
          {filtered.map(p => (
            <ProductCard
              key={p.id}
              product={p}
              variant="grid"
              inCart={cartIds.has(p.id)}
              onAdd={onAddToCart}
              onClick={onSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <p>Nenhum produto disponível neste corredor.</p>
        </div>
      )}

    </div>
  )
}
