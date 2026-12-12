// SegmentedControl.jsx — Pilule de boutons où un seul est actif (ex. FR / EN).
// options : [{ value: 'fr', label: 'FR' }, …]
// label : nom du groupe lu par les lecteurs d'écran (ex. "Langue")
// Le bouton actif est en jaune et porte aria-pressed="true".
import styles from './SegmentedControl.module.css'

export default function SegmentedControl({ label, options, value, onChange, size = 'sm' }) {
  return (
    <div role="group" aria-label={label} className={styles.group}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`${styles.option} ${styles[size]}`}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
