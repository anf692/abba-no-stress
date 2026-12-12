// ImagePlaceholder.jsx — Image, ou emplacement gris avec un libellé tant que l'API n'en fournit pas.
// src : adresse de l'image (null = emplacement vide)
// ratio : proportions, ex. "3/4" ou "16/9" ; sans ratio, le bloc remplit son parent
import styles from './ImagePlaceholder.module.css'

export default function ImagePlaceholder({ src, alt = '', label, ratio, className = '' }) {
  // aspect-ratio est calculé à partir des données : c'est le seul style écrit dans le JSX
  const size = ratio ? { aspectRatio: ratio.replace('/', ' / ') } : undefined

  if (src) {
    return <img src={src} alt={alt} loading="lazy" className={`${styles.image} ${className}`} style={size} />
  }

  return (
    <div className={`${styles.placeholder} ${className}`} style={size}>
      {label}
    </div>
  )
}
