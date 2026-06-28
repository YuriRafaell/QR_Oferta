import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'
import styles from './Profile.module.css'

function CodeBox({ char }) {
  return <span className={styles.codeChar}>{char}</span>
}

function HistoryItem({ item }) {
  const date     = new Date(item.created_at)
  const dateStr  = date.toLocaleDateString('pt-BR')
  const timeStr  = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const code     = item.customer_code || '------'

  return (
    <div className={styles.histItem}>
      <div className={styles.histMain}>
        <p className={styles.histProduct}>{item.product_name}</p>
        <div className={styles.histPricing}>
          <span className={styles.histPaid}>R${Number(item.price_paid).toFixed(2)}</span>
          <span className={styles.histOriginal}>R${Number(item.price_original).toFixed(2)}</span>
          <span className={styles.histDiscount}>-{item.discount_percent}%</span>
        </div>
        <p className={styles.histMeta}>
          {item.corredor ? `Corredor ${item.corredor} · ` : ''}{dateStr} às {timeStr}
        </p>
        <p className={styles.histCode}>Código usado: <strong>{code}</strong></p>
      </div>
      <div className={styles.histSaved}>
        <p className={styles.histSavedLabel}>economizou</p>
        <p className={styles.histSavedValue}>
          R${(Number(item.price_original) - Number(item.price_paid)).toFixed(2)}
        </p>
      </div>
    </div>
  )
}

export default function Profile({ customer, onBack, onLogout }) {
  const [history, setHistory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied,  setCopied]  = useState(false)

  useEffect(() => {
    supabase
      .from('coupons')
      .select('product_name, discount_percent, price_original, price_paid, corredor, created_at, customer_code')
      .eq('customer_id', customer.id)
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        setHistory(data || [])
        setLoading(false)
      })
      .catch(() => {
        setHistory([])
        setLoading(false)
      })
  }, [customer.id])

  const handleCopy = () => {
    navigator.clipboard?.writeText(dailyCode).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const totalSaved = (history || []).reduce(
    (acc, item) => acc + (Number(item.price_original) - Number(item.price_paid)),
    0
  )

  const dailyCode  = customer.dailyCode || customer.customerCode || '------'
  const codeChars  = dailyCode.split('')

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.back} onClick={onBack}>← Voltar</button>
        <button className={styles.logout} onClick={onLogout}>Sair</button>
      </header>

      <div className={styles.body}>
        <div className={styles.identity}>
          <p className={styles.eyebrow}>QR Ofertas · Membro</p>
          <h1 className={styles.name}>{customer.name.toUpperCase()}</h1>
          <p className={styles.email}>{customer.email}</p>
        </div>

        {/* Código do cliente (diário) */}
        <div className={styles.codeCard}>
          <p className={styles.codeLabel}>SEU CÓDIGO DE DESCONTO</p>
          <div className={styles.codeRow}>
            {codeChars.map((c, i) => <CodeBox key={i} char={c} />)}
          </div>
          <button className={styles.copyBtn} onClick={handleCopy}>
            {copied ? '✓ Copiado!' : 'Toque para copiar'}
          </button>
          <p className={styles.codeHint}>Válido hoje · Apresente ao caixa · Renova à meia-noite</p>
        </div>

        {/* Resumo de economia */}
        {history && history.length > 0 && (
          <div className={styles.summary}>
            <div className={styles.summaryItem}>
              <p className={styles.summaryVal}>{history.length}</p>
              <p className={styles.summaryLbl}>cupons usados</p>
            </div>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryItem}>
              <p className={styles.summaryVal}>R${totalSaved.toFixed(2)}</p>
              <p className={styles.summaryLbl}>total economizado</p>
            </div>
          </div>
        )}

        {/* Histórico */}
        <div className={styles.histSection}>
          <p className={styles.histTitle}>Extrato de descontos</p>

          {loading && (
            <div className={styles.loading}>
              <div className={styles.spinner} />
            </div>
          )}

          {!loading && history.length === 0 && (
            <div className={styles.empty}>
              <p>Nenhum cupom utilizado ainda.</p>
              <p>Escaneie um QR code no corredor para começar!</p>
            </div>
          )}

          {!loading && history.map((item, i) => (
            <HistoryItem key={i} item={item} />
          ))}
        </div>
      </div>
    </div>
  )
}
