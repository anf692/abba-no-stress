// Button.jsx — Bouton du site.
// Avec "href" c'est un lien <a> (ex. vers #contact), sinon un vrai <button>.
// variant : "primary" (jaune) ou "secondary" (fond discret)
// size : "md" (grand bouton) ou "sm" (pilule de la barre de navigation)
// icon : nom d'une icône affichée à droite du texte (voir Icon.jsx)
import Icon from './Icon.jsx'
import styles from './Button.module.css'

export default function Button({
  children,
  href,
  variant = 'primary',
  size = 'md',
  icon,
  type = 'button',
  className = '',
  ...rest
}) {
  const classes = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`
  const content = (
    <>
      {children}
      {icon && <Icon name={icon} size={18} strokeWidth={2} />}
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  )
}
