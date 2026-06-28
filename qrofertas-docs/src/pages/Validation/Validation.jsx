import { useState } from 'react'
import { logEvent } from '../../lib/events.js'
import { validateCoupon } from '../../lib/coupons.js'
import { isConfigured } from '../../lib/n8n.js'
import styles from './Validation.module.css'

const STATUS = { IDLE: 'idle', LOADING: 'loading', FOUND: 'found', INVALID: 'invalid', SUCCESS: 'success' }

const REASON_LABEL = {
  not_found: 'Cupom não encontrado.',
  used: 'Este cupom já foi utilizado.',
  expired: 'Cupom expirado.',
  invalid_format: 'Formato inválido. Ex: QR02-AB4C',
}

export default function Validation({ corredor }) {
  const [code, setCode] = useState('')
  const [status, setStatus] = useState(STATUS.IDLE)
  const [product, setProduct] = useState(null)
  const [discount, setDiscount] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')

  const reset = () => {
    setCode(''); setProduct(null); setDiscount(0); setErrorMsg(''); setStatus(STATUS.IDLE)
  }

  const handleSearch = async () => {
    setStatus(STATUS.LOADING); setErrorMsg('')
    const result = await validateCoupon(code)
    if (!result.valid) {
      setErrorMsg(REASON_LABEL[result.reason] || 'Cupom inválido.')
      setStatus(STATUS.INVALID)
      return
    }
    setProduct(result.product); setDiscount(result.discount ?? 0); setStatus(STATUS.FOUND)
  }

  const handleConfirm = () => {
    const normalized = code.trim().toUpperCase()
    const pricePaid = parseFloat((product.price * (1 - discount / 100)).toFixed(2))
    logEvent({
      event_type: 'purchase_confirmed',
      product_id: product.id,
      corredor,
      coupon_code: normalized,
      metadata: { price_paid: pricePaid, discount_applied: discount, validated_via: isConfigured ? 'n8n' : 'local' },
    })
    setStatus(STATUS.SUCCESS)
    setTimeout(reset, 4000)
  }

  if (status === STATUS.SUCCESS) {
    return (
      <div className={styles.successPage}>
        <div className={styles.successCircle}>
          <span className={styles.successCheck}>✓</span>
        </div>
        <p className={styles.successTitle}>VENDA</p>
        <p className={styles.successSub}>CONFIRMADA</p>
        <div className={styles.receiptCard}>
          <div className={styles.receiptRow}>
            <span className={styles.receiptLabel}>Produto</span>
            <span className={styles.receiptValue}>{product?.name}</span>
          </div>
          <div className={styles.receiptRow}>
            <span className={styles.receiptLabel}>Desconto</span>
            <span className={styles.receiptDiscount}>-{discount}%</span>
          </div>
          <div className={styles.receiptRow}>
            <span className={styles.receiptLabel}>Valor pago</span>
            <span className={styles.receiptTotal}>
              R${(product ? product.price * (1 - discount / 100) : 0).toFixed(2)}
            </span>
          </div>
          <div className={styles.receiptDivider}>
            <span className={styles.receiptLabelXs}>Código</span>
            <span className={styles.receiptCode}>{code.toUpperCase()}</span>
          </div>
        </div>
        <p className={styles.resetHint}>Resetando para o próximo cliente...</p>
      </div>
    )
  }

  if (status === STATUS.FOUND && product) {
    const finalPrice = (product.price * (1 - discount / 100)).toFixed(2)
    return (
      <div className={styles.foundPage}>
        <button onClick={reset} className={styles.backBtn}>← Cancelar</button>
        <p className={styles.validLabel}>Cupom válido</p>
        <h2 className={styles.foundHeadline}>PRODUTO ENCONTRADO</h2>
        <p className={styles.validationSource}>
          {isConfigured
            ? <span className={styles.sourceN8n}>✓ Verificado pelo n8n</span>
            : <span className={styles.sourceLocal}>· Decodificado localmente</span>}
        </p>
        <div className={styles.productCard}>
          <span className={styles.productEmoji}>{product.image}</span>
          <div>
            <p className={styles.productName}>{product.name}</p>
            <p className={styles.productCategory}>{product.category}</p>
            <div className={styles.priceRow}>
              <span className={styles.priceMain}>R${finalPrice}</span>
              {discount > 0 && (
                <>
                  <span className={styles.priceOriginal}>R${product.price.toFixed(2)}</span>
                  <span className={styles.discountTag}>-{discount}%</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className={styles.codeRow}>
          <span className={styles.codeLabel}>Código</span>
          <span className={styles.codeValue}>{code.toUpperCase()}</span>
        </div>
        <button onClick={handleConfirm} className={styles.confirmBtn}>Confirmar venda</button>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <span className={styles.topMeta}>Totem · Corredor {corredor || '?'}</span>
        <span className={styles.cashierTag}>CAIXA</span>
      </div>
      <h1 className={styles.headline}>VALIDAR<br />CUPOM</h1>
      <p className={styles.subline}>Digite o código do cupom do cliente</p>

      <label className={styles.fieldLabel}>Código do cupom</label>
      <input
        type="text"
        value={code}
        onChange={e => { setCode(e.target.value); setStatus(STATUS.IDLE); setErrorMsg('') }}
        onKeyDown={e => e.key === 'Enter' && code.length >= 8 && handleSearch()}
        placeholder="Ex: QR02-AB4C"
        maxLength={9}
        autoCapitalize="characters"
        className={styles.codeInput}
      />

      {status === STATUS.INVALID && (
        <div className={styles.error}>
          <span className={styles.errorIcon}>✕</span>
          <p className={styles.errorText}>{errorMsg}</p>
        </div>
      )}

      <div className={styles.flowInfo}>
        <p className={styles.flowTitle}>Fluxo de validação</p>
        <ul className={styles.flowList}>
          <li className={styles.flowItem}><span className={styles.flowNum}>1</span>App envia código para o n8n</li>
          <li className={styles.flowItem}><span className={styles.flowNum}>2</span>N8n consulta e valida no Supabase</li>
          <li className={styles.flowItem}><span className={styles.flowNum}>3</span>Confirmação registra <strong>purchase_confirmed</strong></li>
          {isConfigured
            ? <li className={styles.flowConnected}><span>✓</span>N8n conectado</li>
            : <li className={styles.flowOffline}><span>·</span>N8n não configurado — modo local</li>}
        </ul>
      </div>

      <button
        onClick={handleSearch}
        disabled={status === STATUS.LOADING || code.length < 8}
        className={styles.validateBtn}
      >
        {status === STATUS.LOADING ? 'Verificando no n8n...' : 'Validar código →'}
      </button>
    </div>
  )
}
