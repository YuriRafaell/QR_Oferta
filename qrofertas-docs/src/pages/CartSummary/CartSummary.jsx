import { useState } from 'react'
import { logEvent } from '../../lib/events.js'
import styles from './CartSummary.module.css'

const SEAL_THRESHOLD = 30 // R$ por selo

function SealIcon({ filled }) {
  return (
    <div className={`${styles.seal} ${filled ? styles.sealFilled : styles.sealEmpty}`}>
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
      </svg>
    </div>
  )
}

function GamificationSection({ cart }) {
  const finalTotal     = cart.reduce((s, i) => s + i.product.price * (1 - (i.product.discount || 0) / 100), 0)
  const hasSponsored   = cart.some(i => i.product.sponsored)
  const baseSeals      = Math.floor(finalTotal / SEAL_THRESHOLD)
  const bonusSeals     = hasSponsored ? 1 : 0
  const totalSeals     = baseSeals + bonusSeals
  const progressValue  = finalTotal % SEAL_THRESHOLD
  const progressPct    = (progressValue / SEAL_THRESHOLD) * 100
  const nextSealNeeds  = (SEAL_THRESHOLD - progressValue).toFixed(2).replace('.', ',')
  const sponsoredInCart = cart.filter(i => i.product.sponsored)
  const sponsoredMissing = !hasSponsored

  return (
    <div className={styles.gameSection}>
      <div className={styles.gameHeader}>
        <p className={styles.gameTitle}>PROGRAMA DE SELOS</p>
        {totalSeals > 0 && (
          <span className={styles.gameBadge}>{totalSeals} selo{totalSeals > 1 ? 's' : ''} ganho{totalSeals > 1 ? 's' : ''}</span>
        )}
      </div>

      {/* Seals row */}
      <div className={styles.sealsRow}>
        {Array.from({ length: Math.max(baseSeals + bonusSeals + 1, 3) }, (_, i) => (
          <SealIcon key={i} filled={i < totalSeals} />
        ))}
      </div>

      {/* Seal rules */}
      <div className={styles.gameRules}>
        <div className={`${styles.gameRule} ${baseSeals > 0 ? styles.gameRuleDone : ''}`}>
          <span className={styles.gameRuleIcon}>{baseSeals > 0 ? '✓' : '○'}</span>
          <span>A cada R$30 em compras = 1 selo</span>
          <span className={styles.gameRuleCount}>{baseSeals > 0 ? `${baseSeals}x` : ''}</span>
        </div>
        <div className={`${styles.gameRule} ${hasSponsored ? styles.gameRuleDone : ''}`}>
          <span className={styles.gameRuleIcon}>{hasSponsored ? '✓' : '○'}</span>
          <span>Produto patrocinado no carrinho = +1 selo</span>
          {hasSponsored && <span className={styles.gameRuleCount}>1x</span>}
        </div>
      </div>

      {/* Progress to next seal */}
      {progressValue > 0 && progressValue < SEAL_THRESHOLD && (
        <div className={styles.progressWrap}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
          </div>
          <p className={styles.progressHint}>Faltam R$&nbsp;{nextSealNeeds} para o próximo selo</p>
        </div>
      )}

      {/* Sponsored nudge */}
      {sponsoredMissing && (
        <div className={styles.sponsoredNudge}>
          <span className={styles.nudgeStar}>★</span>
          <p>Adicione um produto patrocinado e ganhe +1 selo extra!</p>
        </div>
      )}
      {hasSponsored && (
        <div className={`${styles.sponsoredNudge} ${styles.sponsoredNudgeDone}`}>
          <span className={styles.nudgeStar}>★</span>
          <p>{sponsoredInCart[0].product.name} · Selo bônus garantido!</p>
        </div>
      )}
    </div>
  )
}

export default function CartSummary({ cart, customer, onBack, onRemove, onClearCart }) {
  const [finalized,   setFinalized]   = useState(false)
  const [celebrating, setCelebrating] = useState(false)

  const totalOriginal = cart.reduce((s, i) => s + Number(i.product.price || 0), 0)
  const totalFinal    = cart.reduce((s, i) => {
    const d = i.product.discount || 0
    return s + i.product.price * (1 - d / 100)
  }, 0)
  const savings       = totalOriginal - totalFinal
  const hasSponsored  = cart.some(i => i.product.sponsored)
  const baseSeals     = Math.floor(totalFinal / SEAL_THRESHOLD)
  const totalSeals    = baseSeals + (hasSponsored ? 1 : 0)
  const dailyCode     = customer?.dailyCode || customer?.customerCode || '------'
  const fmt = (n) => Number(n).toFixed(2).replace('.', ',')

  const handleDone = () => {
    setCelebrating(true)
    logEvent({
      event_type:  'purchase_confirmed',
      customer_id: customer?.id || null,
      metadata: {
        savings:     savings.toFixed(2),
        total_items: cart.length,
        total_final: totalFinal.toFixed(2),
        seals_earned: totalSeals,
      },
    })
  }

  // ── Celebration view ─────────────────────────────────────────────────────
  if (celebrating) {
    const MESSAGES = [
      'Cada real economizado é uma vitória para o seu bolso. Continue assim!',
      'Compra inteligente é isso! Você usou o QR Ofertas e saiu ganhando.',
      'Nordestão agradece a sua visita. Até a próxima feira cheia de ofertas!',
      'Você provou que dá pra economizar sem abrir mão do que gosta. Arrasou!',
    ]
    const msg = MESSAGES[cart.length % MESSAGES.length]

    return (
      <div className={styles.celebratePage}>
        <div className={styles.celebrateTop}>
          <div className={styles.celebrateEmoji}>🎉</div>
          <h1 className={styles.celebrateTitle}>PARABÉNS!</h1>
          <p className={styles.celebrateSub}>{msg}</p>
        </div>

        <div className={styles.celebrateSavingsCard}>
          <p className={styles.celebrateSavingsLabel}>VOCÊ ECONOMIZOU HOJE</p>
          <p className={styles.celebrateSavingsValue}>R$&nbsp;{fmt(savings)}</p>
          <p className={styles.celebrateSavingsContext}>
            de R$&nbsp;{fmt(totalOriginal)} pagou apenas R$&nbsp;{fmt(totalFinal)}
          </p>
        </div>

        {totalSeals > 0 && (
          <div className={styles.celebrateSeals}>
            <p className={styles.celebrateSealsLabel}>SELOS GANHOS NESTA COMPRA</p>
            <div className={styles.sealsRow}>
              {Array.from({ length: totalSeals }, (_, i) => (
                <SealIcon key={i} filled />
              ))}
            </div>
            {hasSponsored && (
              <p className={styles.celebrateSealsHint}>Incluindo +1 selo bônus de produto patrocinado</p>
            )}
          </div>
        )}

        <div className={styles.celebrateProducts}>
          <p className={styles.celebrateProductsTitle}>
            {cart.length} PRODUTO{cart.length > 1 ? 'S' : ''} COM DESCONTO
          </p>
          {cart.map(({ product }, i) => {
            const final = product.price * (1 - (product.discount || 0) / 100)
            return (
              <div key={i} className={styles.celebrateProduct}>
                <span className={styles.celebrateProductEmoji}>{product.image}</span>
                <span className={styles.celebrateProductName}>{product.name}</span>
                <div className={styles.celebrateProductRight}>
                  <span className={styles.celebrateProductPrice}>R$&nbsp;{fmt(final)}</span>
                  {product.discount > 0 && (
                    <span className={styles.celebrateProductBadge}>-{product.discount}%</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className={styles.celebrateActions}>
          <button className={styles.newPurchaseBtn} onClick={onClearCart}>
            Iniciar nova compra →
          </button>
        </div>
      </div>
    )
  }

  // ── Checkout view ────────────────────────────────────────────────────────
  if (finalized) {
    return (
      <div className={styles.page}>
        <div className={styles.checkoutTop}>
          <p className={styles.checkoutEyebrow}>Mostre esta tela no caixa</p>
          <h1 className={styles.checkoutTitle}>FINALIZAR<br />COMPRA</h1>
        </div>

        {/* Code — destaque máximo */}
        <div className={styles.checkoutCodeCard}>
          <p className={styles.checkoutCodeLabel}>CÓDIGO DO CLIENTE · VÁLIDO HOJE</p>
          <div className={styles.codeRow}>
            {dailyCode.split('').map((ch, i) => (
              <span key={i} className={styles.codeChar}>{ch}</span>
            ))}
          </div>
          <p className={styles.checkoutCodeHint}>
            Informe ao caixa · Descontos aplicados automaticamente
          </p>
        </div>

        {/* Savings summary */}
        <div className={styles.checkoutSavings}>
          <div className={styles.checkoutSavingsRow}>
            <span>Subtotal</span>
            <span>R$&nbsp;{fmt(totalOriginal)}</span>
          </div>
          <div className={styles.checkoutSavingsRow}>
            <span>Descontos QR Ofertas</span>
            <span className={styles.savingsGreen}>- R$&nbsp;{fmt(savings)}</span>
          </div>
          <div className={styles.checkoutTotal}>
            <span>TOTAL A PAGAR</span>
            <span>R$&nbsp;{fmt(totalFinal)}</span>
          </div>
        </div>

        {/* Seals earned */}
        {totalSeals > 0 && (
          <div className={styles.checkoutSeals}>
            <p className={styles.checkoutSealsLabel}>SELOS GANHOS NESTA COMPRA</p>
            <div className={styles.sealsRow}>
              {Array.from({ length: totalSeals }, (_, i) => (
                <SealIcon key={i} filled />
              ))}
            </div>
          </div>
        )}

        {/* Product list (no remove) */}
        <div className={styles.items}>
          <p className={styles.itemsTitle}>{cart.length} PRODUTO{cart.length > 1 ? 'S' : ''}</p>
          {cart.map(({ product }, i) => {
            const final = product.price * (1 - (product.discount || 0) / 100)
            return (
              <div key={i} className={styles.item}>
                <span className={styles.itemEmoji}>{product.image}</span>
                <div className={styles.itemInfo}>
                  <p className={styles.itemName}>{product.name}</p>
                  <div className={styles.itemPricing}>
                    {product.discount > 0 && (
                      <span className={styles.itemOriginal}>R$&nbsp;{fmt(product.price)}</span>
                    )}
                    <span className={styles.itemFinal}>R$&nbsp;{fmt(final)}</span>
                    {product.discount > 0 && (
                      <span className={styles.itemBadge}>-{product.discount}%</span>
                    )}
                    {product.sponsored && (
                      <span className={styles.sponsoredTag}>★ Patrocinado</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className={styles.checkoutActions}>
          <button className={styles.doneBtn} onClick={handleDone}>
            Já fui ao caixa · Ver resumo →
          </button>
          <button className={styles.backCheckoutBtn} onClick={() => setFinalized(false)}>
            ← Voltar e editar lista
          </button>
        </div>
      </div>
    )
  }

  // ── Shopping view ────────────────────────────────────────────────────────
  return (
    <div className={styles.page}>

      <header className={styles.header}>
        <button className={styles.back} onClick={onBack}>← Voltar</button>
        <h1 className={styles.title}>Meu Carrinho</h1>
        <p className={styles.subtitle}>
          {cart.length} produto{cart.length !== 1 ? 's' : ''} selecionado{cart.length !== 1 ? 's' : ''}
        </p>
      </header>

      {/* Hero savings */}
      <div className={styles.savingsHero}>
        <p className={styles.savingsLabel}>ECONOMIA TOTAL NESTA FEIRA</p>
        <p className={styles.savingsValue}>R$&nbsp;{fmt(savings)}</p>
        <p className={styles.savingsSub}>
          de R$&nbsp;{fmt(totalOriginal)} por R$&nbsp;{fmt(totalFinal)}
        </p>
      </div>

      {/* Gamification */}
      <GamificationSection cart={cart} />

      {/* Daily code */}
      <div className={styles.codeSection}>
        <p className={styles.codeLabel}>CÓDIGO DO CLIENTE · VÁLIDO HOJE</p>
        <div className={styles.codeRow}>
          {dailyCode.split('').map((ch, i) => (
            <span key={i} className={styles.codeChar}>{ch}</span>
          ))}
        </div>
        <p className={styles.codeHint}>Apresente ao caixa junto com os produtos</p>
      </div>

      {/* Items */}
      <div className={styles.items}>
        <p className={styles.itemsTitle}>PRODUTOS COM DESCONTO</p>
        {cart.map(({ product }, i) => {
          const hasD  = product.discount > 0
          const final = hasD ? product.price * (1 - product.discount / 100) : product.price
          const saved = product.price - final

          return (
            <div key={i} className={styles.item}>
              <span className={styles.itemEmoji}>{product.image}</span>
              <div className={styles.itemInfo}>
                <p className={styles.itemName}>
                  {product.name}
                  {product.sponsored && <span className={styles.sponsoredInline}> ★</span>}
                </p>
                <div className={styles.itemPricing}>
                  {hasD && <span className={styles.itemOriginal}>R$&nbsp;{fmt(product.price)}</span>}
                  <span className={styles.itemFinal}>R$&nbsp;{fmt(final)}</span>
                  {hasD && <span className={styles.itemBadge}>-{product.discount}%</span>}
                </div>
                {hasD && <p className={styles.itemSaved}>Economize R$&nbsp;{fmt(saved)}</p>}
              </div>
              <button className={styles.removeBtn} onClick={() => onRemove(product.id)} aria-label="Remover">
                ×
              </button>
            </div>
          )
        })}
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button className={styles.finalizeBtn} onClick={() => setFinalized(true)}>
          Finalizar compra →
        </button>
        <button className={styles.moreBtn} onClick={onBack}>
          + Adicionar mais produtos
        </button>
        <button className={styles.clearBtn} onClick={onClearCart}>
          Limpar carrinho
        </button>
      </div>

    </div>
  )
}
