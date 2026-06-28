import styles from './Button.module.css'

export default function Button({ variant = 'primary', children, icon, disabled, onClick, type = 'button' }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={styles[variant]}
    >
      <span>{children}</span>
      {icon && <span aria-hidden="true">{icon}</span>}
    </button>
  )
}
