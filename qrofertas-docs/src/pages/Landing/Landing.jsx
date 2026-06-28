import { useEffect } from 'react'
import Button from '../../components/Button/Button.jsx'
import { logEvent } from '../../lib/events.js'
import styles from './Landing.module.css'

export default function Landing({ corredor, customer, onContinue, onProfile }) {
  useEffect(() => {
    logEvent({
      event_type:  'qr_scan',
      customer_id: customer?.id || null,
      corredor,
      metadata:    { url: window.location.href },
    })
  }, [])

  return (
    <div className={styles.page}>
      <div className={styles.eyebrow}>
        <span className={styles.corredorTag}>Corredor {corredor || '?'}</span>
        {customer ? (
          <button className={styles.customerTag} onClick={onProfile}>
            {customer.name.split(' ')[0]} · Perfil →
          </button>
        ) : null}
      </div>

      <div className={styles.hero}>
        <p className={styles.tagline}>Oferta exclusiva para você</p>
        <h1 className={styles.headline}>ECONOMIZE<br />AGORA</h1>

        <div className={styles.badge}>
          <div className={styles.badgeCircle}>
            <span className={styles.badgeIcon}>%</span>
          </div>
          <p className={styles.badgeText}>
            Produtos com desconto<br />
            <span className={styles.badgeHighlight}>prontos pra você levar</span>
          </p>
        </div>

        {/* Programa de Selos */}
        <div className={styles.sealsBanner}>
          <p className={styles.sealsBannerEyebrow}>PROGRAMA DE SELOS</p>
          <div className={styles.sealsItems}>
            <div className={styles.sealsItem}>
              <span className={styles.sealsItemIcon}>⭐</span>
              <span className={styles.sealsItemText}>A cada <strong>R$30</strong> em compras = <strong>1 selo</strong></span>
            </div>
            <div className={styles.sealsItem}>
              <span className={styles.sealsItemIcon}>★</span>
              <span className={styles.sealsItemText}>Produto <strong>★ patrocinado</strong> no carrinho = <strong>+1 selo extra</strong></span>
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="primary" icon="→" onClick={() => onContinue('offer')}>
            Ver ofertas do corredor
          </Button>
          <Button variant="secondary" icon="→" onClick={() => onContinue('substitute')}>
            Não achei o que procurava
          </Button>
          <Button variant="secondary" icon="🗺" onClick={() => onContinue('map')}>
            Mapa da loja
          </Button>
        </div>
      </div>

      <p className={styles.footer}>Válido enquanto durar o estoque · qrofertas.site</p>
    </div>
  )
}
