// IconButton.jsx — Bouton rond qui ne contient qu'une icône (thème, menu…).
// "label" est obligatoire : c'est le texte lu par les lecteurs d'écran (aria-label).
// variant : "field" (fond discret) ou "inverse" (fond de la couleur du texte, ex. bouton menu)
import Icon from './Icon.jsx'
import styles from './IconButton.module.css'

export default function IconButton({ label, icon, onClick, variant = 'field', ...rest }) {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]}`}
      aria-label={label}
      onClick={onClick}
      {...rest}
    >
      <Icon name={icon} size={19} />
    </button>
  )
}
