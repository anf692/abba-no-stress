// Button.jsx — Bouton du site.
// Avec "href" c'est un lien <a> (ex. vers #contact), avec "to" un lien interne
// de React Router (change de page sans recharger), sinon un vrai <button>.
// variant : "primary" (jaune), "secondary" (fond discret) ou "outline" (bordure seule)
// size : "md" (grand bouton) ou "sm" (pilule de la barre de navigation)
// icon : nom d'une icône affichée à droite du texte (voir Icon.jsx)
// iconStart : nom d'une icône affichée à gauche du texte
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import styles from './Button.module.css'

export default function Button({
  children,
  href,
  to,
  variant = 'primary',
  size = 'md',
  icon,
  iconStart,
  type = 'button',
  className = '',
  ...rest
}) {
  const classes = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`
  const content = (
    <>
      {iconStart && <Icon name={iconStart} size={18} strokeWidth={2} />}
      {children}
      {icon && <Icon name={icon} size={18} strokeWidth={2} />}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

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
