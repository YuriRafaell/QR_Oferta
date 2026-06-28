import { useState } from 'react'
import styles from './CouponDisplay.module.css'

export default function CouponDisplay({ code, discount, productName, productEmoji, expiresAt, priceOriginal, priceFinal }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const chars = (code || '------').split('')

  return (
    <div className={styles.ticket}>

      {/* Header */}
      <div className={styles.header}>
        <p className={styles.headerTitle}>SEU CÓDIGO DE DESCONTO</p>
        <p className={styles.headerSub}>INFORME NO CAIXA</p>
      </div>

      {/* Código em boxes individuais */}
      <div className={styles.codeSection}>
        <div className={styles.codeRow}>
          {chars.map((c, i) => (
            <span key={i} className={styles.codeChar}>{c}</span>
          ))}
        </div>
        <button className={styles.copyBtn} onClick={handleCopy}>
          {copied ? '✓ Copiado!' : 'Toque para copiar'}
        </button>
      </div>

      {/* Separador perfurado */}
      <div className={styles.perforated}>
        <div className={styles.hole} />
        <div className={styles.dashedLine} />
        <div className={styles.holeRight} />
      </div>

      {/* Produto + desconto */}
      <div className={styles.productRow}>
        {productEmoji && <span className={styles.productEmoji}>{productEmoji}</span>}
        <div className={styles.productInfo}>
          <p className={styles.productName}>{productName}</p>
          <div className={styles.productPricing}>
            {priceFinal && <span className={styles.priceFinal}>R${priceFinal}</span>}
            {priceOriginal && <span className={styles.priceOriginal}>R${priceOriginal}</span>}
            {discount > 0 && <span className={styles.discountBadge}>-{discount}%</span>}
          </div>
        </div>
      </div>

      <p className={styles.footer}>
        Válido até {new Date(expiresAt).toLocaleDateString('pt-BR')}
      </p>
    </div>
  )
}
