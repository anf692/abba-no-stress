// SectionHeading.jsx — Titre de section : un surtitre jaune facultatif puis le grand titre (h2).
// id : identifiant du h2, utilisé par la section dans aria-labelledby.
import styles from './SectionHeading.module.css'

export default function SectionHeading({ id, kicker, title, className = '' }) {
  return (
    <div className={`${styles.heading} ${className}`}>
      {kicker && <span className={styles.kicker}>{kicker}</span>}
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
    </div>
  )
}
