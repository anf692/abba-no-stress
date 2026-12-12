// Toast.jsx — Petit message de confirmation en bas à droite (ex. « Événement enregistré. »).
// La zone existe toujours (role="status") pour que les lecteurs d'écran annoncent chaque nouveau message.
// tone : "success" (par défaut) ou "error"
import styles from './Toast.module.css'

export default function Toast({ message, tone = 'success' }) {
  return (
    <div role="status" aria-live="polite" className={styles.zone}>
      {message && <p className={`glass glass--strong ${styles.toast} ${styles[tone]}`}>{message}</p>}
    </div>
  )
}
