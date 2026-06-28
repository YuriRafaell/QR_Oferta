import { useEffect, useRef, useState } from 'react'
import CouponDisplay from '../../components/CouponDisplay/CouponDisplay.jsx'
import { logEvent } from '../../lib/events.js'
import { supabase } from '../../lib/supabase.js'
import styles from './Coupon.module.css'

export default function Coupon({ product, corredor, customer, onBack, onUsed }) {
  const code      = customer?.dailyCode || customer?.customerCode || '------'
  const discount  = product.discount > 0 ? product.discount : 10
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  const finalPrice = (product.price * (1 - discount / 100)).toFixed(2)

  const [used, setUsed] = useState(false)
  const couponRowId = useRef(null)

  useEffect(() => {
    logEvent({
      event_type:   'coupon_generated',
      customer_id:  customer?.id || null,
      product_id:   product.id,
      product_name: product.name,
      category:     product.category,
      corredor,
      coupon_code:  code,
      metadata: {
        price_original:   product.price,
        price_paid:       parseFloat(finalPrice),
        discount_percent: discount,
        expires_at:       expiresAt,
      },
    })

    if (customer?.id) {
      supabase.from('coupons').insert({
        customer_id:      customer.id,
        customer_code:    code,
        product_id:       product.id,
        product_name:     product.name,
        product_category: product.category,
        discount_percent: discount,
        price_original:   product.price,
        price_paid:       parseFloat(finalPrice),
        corredor:         parseInt(corredor) || null,
        expires_at:       expiresAt,
        status:           'open',
      })
      .select('id')
      .single()
      .then(({ data }) => {
        if (data?.id) couponRowId.current = data.id
      })
    }
  }, [])

  const handleUsed = () => {
    setUsed(true)

    logEvent({
      event_type:   'coupon_used',
      customer_id:  customer?.id || null,
      product_id:   product.id,
      product_name: product.name,
      category:     product.category,
      corredor,
      coupon_code:  code,
    })

    if (couponRowId.current) {
      supabase.from('coupons')
        .update({ status: 'used', used_at: new Date().toISOString() })
        .eq('id', couponRowId.current)
        .then(() => {})
    }

    setTimeout(() => onUsed?.(), 1500)
  }

  const steps = [
    'Pegue o produto nas prateleiras',
    'Vá ao caixa e informe seu código',
    'Desconto aplicado na hora',
  ]

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <button onClick={onBack} className={styles.backBtn}>← Voltar</button>
        <p className={styles.eyebrow}>Seu cupom</p>
        <h1 className={styles.headline}>PRONTO!</h1>
      </div>

      <div className={styles.body}>
        <CouponDisplay
          code={code}
          discount={discount}
          productName={product.name}
          productEmoji={product.image}
          expiresAt={expiresAt}
          priceOriginal={product.price.toFixed(2)}
          priceFinal={finalPrice}
        />

        <div className={styles.howToUse}>
          <p className={styles.howTitle}>Como usar</p>
          <ol className={styles.stepList}>
            {steps.map((step, i) => (
              <li key={i} className={styles.step}>
                <span className={styles.stepNum}>{i + 1}</span>
                <span className={styles.stepText}>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {used ? (
          <div className={styles.successMsg}>
            Cupom registrado! Redirecionando as ofertas...
          </div>
        ) : (
          <button onClick={handleUsed} className={styles.confirmBtn}>
            Já peguei o produto
          </button>
        )}

        <p className={styles.legalNote}>
          Código válido hoje · Não cumulativo · Apresente ao caixa
        </p>
      </div>
    </div>
  )
}
