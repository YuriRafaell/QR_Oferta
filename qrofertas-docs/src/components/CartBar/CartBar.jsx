import styles from './CartBar.module.css'

export default function CartBar({ cart, customer, onViewCart, onRegister }) {
  if (!cart || cart.length === 0) return null

  const totalOriginal = cart.reduce((s, i) => s + Number(i.product.price || 0), 0)
  const totalFinal    = cart.reduce((s, i) => {
    const d = i.product.discount || 0
    return s + i.product.price * (1 - d / 100)
  }, 0)
  const savings = totalOriginal - totalFinal
  const fmt = (n) => n.toFixed(2).replace('.', ',')

  if (!customer) {
    return (
      <div className={styles.bar}>
        <div className={styles.incentive}>
          <p className={styles.incentiveTitle}>
            {cart.length} produto{cart.length > 1 ? 's' : ''} selecionado{cart.length > 1 ? 's' : ''}
          </p>
          <p className={styles.incentiveSub}>
            {savings > 0
              ? `Cadastre-se grátis e economize R$ ${fmt(savings)} nesta feira`
              : 'Cadastre-se grátis e resgate seus cupons de desconto'}
          </p>
        </div>
        <button className={styles.registerBtn} onClick={onRegister}>
          Cadastrar grátis
        </button>
      </div>
    )
  }

  return (
    <div className={styles.bar}>
      <div className={styles.left}>
        <span className={styles.count}>
          {cart.length} {cart.length === 1 ? 'produto' : 'produtos'}
        </span>
        <span className={styles.savings}>
          Economize R$&nbsp;{fmt(savings)}
        </span>
      </div>
      <button className={styles.btn} onClick={onViewCart}>
        Ver cupons →
      </button>
    </div>
  )
}
