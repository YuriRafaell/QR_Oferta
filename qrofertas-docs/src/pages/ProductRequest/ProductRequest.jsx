import { useState, useMemo } from 'react'
import Button from '../../components/Button/Button.jsx'
import { logEvent } from '../../lib/events.js'
import { searchProducts, CORRIDOR_LABELS } from '../../lib/recommendations.js'
import { getBrandsForProduct } from '../../data/brands.js'
import styles from './ProductRequest.module.css'

const ALL_CORRIDORS = [1, 2, 3, 4, 5, 6]

export default function ProductRequest({ corredor, onContinue, onBack }) {
  const [produto,    setProduto]    = useState('')
  const [marca,      setMarca]      = useState('')
  const [currentCorr, setCurrentCorr] = useState(parseInt(corredor) || 1)
  const [submitted,  setSubmitted]  = useState(false)

  const suggestions  = useMemo(() => searchProducts(produto), [produto])
  const brandOptions = useMemo(() => getBrandsForProduct(produto), [produto])

  const handleSubmit = (value = produto, brand = marca) => {
    if (submitted) return
    const trimmed      = (value || '').trim()
    const trimmedBrand = (brand || '').trim()
    setSubmitted(true)

    if (trimmed) {
      logEvent({
        event_type:      'product_request',
        corredor:        currentCorr,
        produto_buscado: trimmed,
        metadata: {
          marca_desejada:        trimmedBrand || null,
          corredor_onde_procurou: currentCorr,
        },
      })
    }

    setTimeout(() => onContinue(trimmed || null, currentCorr), 800)
  }

  const handleSelect = (productName) => {
    setProduto(productName)
    handleSubmit(productName, marca)
  }

  const showBrandField  = produto.trim().length >= 2
  const showSuggestions = suggestions.length > 0 && !submitted

  return (
    <div className={styles.page}>
      {onBack && <button className={styles.back} onClick={onBack}>← Voltar</button>}

      <p className={styles.eyebrow}>Não encontrei o produto</p>
      <h1 className={styles.headline}>QUAL PRODUTO<br />VOCÊ PROCUROU?</h1>
      <p className={styles.description}>
        Registramos sua busca e mostramos alternativas disponíveis.
      </p>

      <label className={styles.fieldLabel}>Nome do produto</label>
      <input
        className={styles.input}
        type="text"
        placeholder="Ex: Hambúrguer, leite, pão..."
        value={produto}
        onChange={e => { setProduto(e.target.value); setSubmitted(false) }}
        onKeyDown={e => e.key === 'Enter' && handleSubmit()}
        autoFocus
        disabled={submitted}
      />

      {/* Marca desejada */}
      {showBrandField && !submitted && (
        <div className={styles.brandRow}>
          <label className={styles.fieldLabel}>Marca desejada (opcional)</label>
          <input
            className={styles.brandInput}
            list="brand-list"
            type="text"
            placeholder="Ex: Seara, Nestlé..."
            value={marca}
            onChange={e => setMarca(e.target.value)}
            disabled={submitted}
          />
          <datalist id="brand-list">
            {brandOptions.map(b => <option key={b} value={b} />)}
          </datalist>
        </div>
      )}

      {/* Sugestões ao vivo */}
      {showSuggestions && (
        <div className={styles.suggestions}>
          <p className={styles.suggestTitle}>Encontramos no estoque:</p>
          {suggestions.slice(0, 4).map(p => (
            <button
              key={p.id}
              className={styles.suggestion}
              onClick={() => handleSelect(p.name)}
            >
              <span className={styles.suggestEmoji}>{p.image}</span>
              <div className={styles.suggestInfo}>
                <span className={styles.suggestName}>{p.name}</span>
                <span className={styles.suggestMeta}>
                  {p.stock?.corredor} · {CORRIDOR_LABELS[p.stock?.corredor] || 'Corredor'}
                  {p.sponsored && <span className={styles.suggestSeal}> · ★ +1 selo</span>}
                </span>
              </div>
              <span className={styles.suggestPrice}>
                {p.discount > 0
                  ? <><s className={styles.suggestOld}>R${p.price.toFixed(2)}</s> R${(p.price*(1-p.discount/100)).toFixed(2)}</>
                  : `R$${p.price.toFixed(2)}`
                }
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Corredor onde estou */}
      {!submitted && (
        <div className={styles.locationSection}>
          <div className={styles.locationCard}>
            <span className={styles.locationIcon}>📍</span>
            <div>
              <p className={styles.locationMeta}>Corredor onde estou</p>
              <p className={styles.locationValue}>
                {currentCorr} · {CORRIDOR_LABELS[currentCorr] || `Corredor ${currentCorr}`}
              </p>
            </div>
          </div>
          <div className={styles.corridorPicker}>
            {ALL_CORRIDORS.map(n => (
              <button
                key={n}
                className={n === currentCorr ? styles.corrBtnActive : styles.corrBtn}
                onClick={() => setCurrentCorr(n)}
              >
                <span className={styles.corrBtnNum}>{n}</span>
                <span className={styles.corrBtnLabel}>{(CORRIDOR_LABELS[n] || '').split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {submitted && (
        <div className={styles.feedback}>
          <span>✓</span>
          {produto.trim() ? 'Registrado! Buscando similares...' : 'Buscando alternativas...'}
        </div>
      )}

      <div className={styles.actions}>
        <Button
          variant={produto.trim() ? 'primary' : 'secondary'}
          icon="→"
          onClick={() => handleSubmit()}
          disabled={submitted}
        >
          {produto.trim() ? 'Registrar e buscar similares' : 'Ver todos os produtos'}
        </Button>
        <p className={styles.hint}>Sua solicitação é enviada à equipe do supermercado</p>
      </div>
    </div>
  )
}
