import styles from './SectionLabel.module.css'

export default function SectionLabel({ icon, title, subtitle }) {
  return (
    <div className={styles.wrapper}>
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <h2 className={styles.title}>{title}</h2>
      {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
    </div>
  )
}
