// Toggle.jsx — Interrupteur marche / arrêt (piste verte quand il est activé).
// C'est un vrai bouton avec role="switch" et aria-checked : lu correctement par les lecteurs d'écran.
// label : texte de l'interrupteur. showLabel={false} le cache à l'écran (il reste lu à voix haute).
import styles from './Toggle.module.css'

export default function Toggle({ checked, onChange, label, showLabel = true, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={showLabel ? undefined : label}
      disabled={disabled}
      className={styles.toggle}
      onClick={() => onChange(!checked)}
    >
      <span aria-hidden="true" className={styles.track}>
        <span className={styles.thumb} />
      </span>
      {showLabel && <span className={styles.label}>{label}</span>}
    </button>
  )
}
