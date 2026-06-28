import { useState, useEffect } from 'react'
import { logEvent } from '../../lib/events.js'
import { CORRIDOR_LABELS } from '../../lib/recommendations.js'
import styles from './ProductDetail.module.css'

// Corredores entre dois pontos (texto simples)
function routeSteps(from, to) {
  if (!from || !to || from === to) return null
  const diff = Math.abs(to - from)
  const dir = to > from ? 'em frente' : 'para trás'
  if (diff === 1) return `1 corredor ${dir}`
  return `${diff} corredores ${dir}`
}

export default function ProductDetail({ product, userCorredor, customer, cart, onGetCoupon, onAddToCart, onRemoveFromCart, onViewMap, onBack }) {
  const inCart = !!(cart || []).find(i => i.product?.id === product.id)

  useEffect(() => {
    logEvent({
      event_type:   'product_view',
      customer_id:  customer?.id || null,
      product_id:   product.id,
      product_name: product.name,
      category:     product.category,
      corredor:     product.stock?.corredor || userCorredor || null,
    })
  }, [product.id])

  const handleToggleCart = () => {
    if (inCart) {
      onRemoveFromCart?.(product.id)
    } else {
      onAddToCart?.(product)
    }
  }
  const hasDiscount = product.discount > 0
  const finalPrice  = hasDiscount
    ? (product.price * (1 - product.discount / 100)).toFixed(2)
    : product.price.toFixed(2)
  const productCorredor = product.stock?.corredor
  const userCorr        = parseInt(userCorredor) || null
  const step            = productCorredor && userCorr ? routeSteps(userCorr, productCorredor) : null
  const sameLocation    = userCorr && productCorredor && userCorr === productCorredor

  return (
    <div className={styles.page}>

      <button className={styles.back} onClick={onBack}>← Voltar</button>

      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.emojiWrap}>
          <span className={styles.emoji}>{product.image}</span>
        </div>
        {productCorredor && (
          <span className={styles.corridorBadge}>
            Corredor {productCorredor} · {CORRIDOR_LABELS[productCorredor] || ''}
          </span>
        )}
        {product.sponsored && (
          <span className={styles.sponsoredBadge}>★ Patrocinado · Ganhe +1 selo</span>
        )}
        <h1 className={styles.name}>{product.name.toUpperCase()}</h1>
        <p className={styles.category}>{product.category}</p>
      </div>

      {/* Preço */}
      <div className={styles.pricing}>
        {hasDiscount ? (
          <>
            <div className={styles.priceRow}>
              <span className={styles.priceFinal}>R${finalPrice}</span>
              <span className={styles.discountBadge}>-{product.discount}% OFF</span>
            </div>
            <span className={styles.priceOld}>de R${product.price.toFixed(2)}</span>
          </>
        ) : (
          <span className={styles.priceFull}>R${finalPrice}</span>
        )}
      </div>

      {/* Como chegar */}
      {productCorredor && (
        <div className={styles.route}>
          <p className={styles.routeTitle}>COMO CHEGAR</p>

          <div className={styles.routeSteps}>
            {userCorr ? (
              <>
                <div className={styles.routeStep}>
                  <div className={`${styles.routeDot} ${styles.dotBlue}`} />
                  <div>
                    <p className={styles.routeStepLabel}>Você está</p>
                    <p className={styles.routeStepValue}>Corredor {userCorr}</p>
                  </div>
                </div>

                {!sameLocation && step && (
                  <div className={styles.routeArrow}>
                    <div className={styles.routeLine} />
                    <span className={styles.routeStepNote}>{step}</span>
                  </div>
                )}

                {sameLocation && (
                  <div className={styles.routeArrow}>
                    <span className={styles.routeStepNote}>Você já está no corredor certo!</span>
                  </div>
                )}

                <div className={styles.routeStep}>
                  <div className={`${styles.routeDot} ${styles.dotRed}`} />
                  <div>
                    <p className={styles.routeStepLabel}>Produto em</p>
                    <p className={styles.routeStepValue}>
                      {productCorredor} · {CORRIDOR_LABELS[productCorredor] || `Corredor ${productCorredor}`}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className={styles.routeStep}>
                <div className={`${styles.routeDot} ${styles.dotRed}`} />
                <div>
                  <p className={styles.routeStepLabel}>Produto em</p>
                  <p className={styles.routeStepValue}>
                    {productCorredor} · {CORRIDOR_LABELS[productCorredor] || `Corredor ${productCorredor}`}
                  </p>
                </div>
              </div>
            )}
          </div>

          <button className={styles.mapBtn} onClick={() => onViewMap(product)}>
            🗺 Ver caminho no mapa
          </button>
        </div>
      )}

      {/* CTA */}
      <div className={styles.actions}>
        <button
          className={`${styles.addCartBtn} ${inCart ? styles.addCartBtnDone : ''}`}
          onClick={handleToggleCart}
        >
          {inCart ? '− Remover da lista' : '+ Adicionar à lista de descontos'}
        </button>
        <button className={styles.couponBtn} onClick={onGetCoupon}>
          {customer ? 'Pegar cupom individual →' : 'Entrar e pegar cupom →'}
        </button>
        {!customer && (
          <p className={styles.loginHint}>Você precisa estar logado para gerar o cupom</p>
        )}
      </div>

    </div>
  )
}
