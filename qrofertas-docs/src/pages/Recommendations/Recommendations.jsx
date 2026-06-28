import { useState } from 'react'
import ProductCard from '../../components/ProductCard/ProductCard.jsx'
import { useDragScroll } from '../../hooks/useDragScroll.js'
import styles from './Recommendations.module.css'

export default function Recommendations({
  recommendations, corredor, customer, cart,
  onAddToCart, onRemoveFromCart, onSelectProduct, onViewMap, onBack
}) {
  const { context, similar, complementary, nearExpiry } = recommendations
  const [activeSection, setActiveSection] = useState('similar')

  const promoRef = useDragScroll()
  const cartIds  = new Set((cart || []).map(i => i.product.id))

  const tabs = [
    similar.length > 0      && { id: 'similar',       label: 'Encontrados',   count: similar.length },
    complementary.length > 0 && { id: 'complementary', label: 'Vai bem junto', count: complementary.length },
    nearExpiry.length > 0    && { id: 'promo',         label: 'Promoções',     count: nearExpiry.length },
  ].filter(Boolean)

  const activeProducts = {
    similar,
    complementary,
    promo: nearExpiry,
  }[activeSection] || similar

  // Fall through to first available section
  const initialTab = tabs[0]?.id || 'similar'
  const current    = tabs.find(t => t.id === activeSection) ? activeSection : initialTab

  const title = context.produtoBuscado
    ? `"${context.produtoBuscado}"`
    : `Corredor ${corredor}`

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
          <p className={styles.storeName}>Resultados para</p>
          <p className={styles.searchTitle}>{title}</p>
        </div>
        <div className={styles.topRight} />
      </header>

      {/* ── Section tabs ── */}
      {tabs.length > 1 && (
        <div className={styles.tabsWrap}>
          {tabs.map(t => (
            <button
              key={t.id}
              className={`${styles.tab} ${current === t.id ? styles.tabActive : ''}`}
              onClick={() => setActiveSection(t.id)}
            >
              {t.label}
              <span className={styles.tabCount}>{t.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Promo scroll (if promo tab active) ── */}
      {current === 'promo' && (
        <section className={styles.promoSection}>
          <div className={styles.promoScroll} ref={promoRef}>
            {nearExpiry.map(p => (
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

      {/* ── Grid ── */}
      {current !== 'promo' && (
        <>
          <div className={styles.gridHeader}>
            <p className={styles.gridLabel}>
              {tabs.find(t => t.id === current)?.label || 'Produtos'}
            </p>
            <span className={styles.gridCount}>{activeProducts.length} itens</span>
          </div>

          {activeProducts.length > 0 ? (
            <div className={styles.productGrid}>
              {activeProducts.map(p => (
                <ProductCard
                  key={p.id}
                  product={p}
                  variant="grid"
                  inCart={cartIds.has(p.id)}
                  onAdd={onAddToCart}
                onRemove={onRemoveFromCart}
                  onClick={onSelectProduct}
                />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <p>Nenhum produto encontrado.</p>
              <p>Tente buscar com outro termo.</p>
            </div>
          )}
        </>
      )}

    </div>
  )
}
