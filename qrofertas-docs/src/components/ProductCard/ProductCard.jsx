import { useState } from 'react'
import styles from './ProductCard.module.css'

const CATEGORY_BG = {
  'Carnes':      '#FFF0F0',
  'Laticínios':  '#EEF6FF',
  'Mercearia':   '#FFF5E6',
  'Bebidas':     '#F0EEFF',
  'Higiene':     '#EDFFF5',
  'Condimentos': '#FEFCE8',
  'Limpeza':     '#E6F9FF',
  'Padaria':     '#FFF8E6',
  'Panificados': '#FFF8E6',
  'Frios':       '#EEF6FF',
  'Hortifruti':  '#EDFFF0',
}

function getCategoryBg(category) {
  return CATEGORY_BG[category] || '#F8FAFC'
}

export default function ProductCard({ product, variant = 'grid', inCart, onAdd, onRemove, onClick }) {
  const [justAdded, setJustAdded] = useState(false)

  const hasDiscount = product.discount > 0
  const finalPrice  = hasDiscount
    ? (product.price * (1 - product.discount / 100)).toFixed(2)
    : null

  const active = inCart || justAdded

  const handleToggle = (e) => {
    e.stopPropagation()
    if (inCart) {
      onRemove?.(product.id)
    } else {
      onAdd?.(product)
      setJustAdded(true)
      setTimeout(() => setJustAdded(false), 1200)
    }
  }

  return (
    <article
      className={`${styles.card} ${styles[variant]}`}
      onClick={() => onClick?.(product)}
    >
      <div
        className={styles.imageArea}
        style={{ background: getCategoryBg(product.category) }}
      >
        <span className={styles.emoji}>{product.image}</span>

        {hasDiscount && (
          <span className={styles.discountBadge}>-{product.discount}%</span>
        )}

        {active && (
          <span className={styles.inCartMark}>✓</span>
        )}

        {product.sponsored && (
          <span className={styles.sponsoredStrip}>★ Patrocinado · +1 selo</span>
        )}
      </div>

      <div className={styles.info}>
        <p className={styles.name}>{product.name}</p>

        <div className={styles.bottomRow}>
          <div className={styles.pricing}>
            {hasDiscount ? (
              <>
                <span className={styles.original}>R${product.price.toFixed(2)}</span>
                <span className={styles.final}>R${finalPrice}</span>
              </>
            ) : (
              <span className={styles.full}>R${product.price.toFixed(2)}</span>
            )}
          </div>

          <button
            className={`${styles.addBtn} ${active ? styles.addBtnActive : ''}`}
            onClick={handleToggle}
            aria-label={active ? 'Remover' : 'Adicionar'}
            title={active ? 'Remover da lista' : 'Adicionar à lista'}
          >
            {active ? '−' : '+'}
          </button>
        </div>
      </div>
    </article>
  )
}
