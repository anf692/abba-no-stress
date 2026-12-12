// Field.jsx — Champ de formulaire complet : libellé, champ (input ou textarea) et message d'erreur.
// L'erreur s'affiche sous le champ et lui est reliée (aria-describedby, aria-invalid)
// pour que les lecteurs d'écran la lisent.
// Toutes les autres props (value, onChange, maxLength, autoComplete…) vont au champ.
import styles from './Field.module.css'

export default function Field({ id, label, error, multiline = false, ...inputProps }) {
  const errorId = `${id}-error`
  const Input = multiline ? 'textarea' : 'input'

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <Input
        id={id}
        className={`${styles.input} ${multiline ? styles.textarea : ''}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
