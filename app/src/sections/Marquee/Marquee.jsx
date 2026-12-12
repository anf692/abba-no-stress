// Marquee.jsx — Bandeau des métiers sous le hero (Télévision ✦ Stand-up ✦ …).
// La liste est écrite deux fois à la suite : quand l'animation a fait défiler
// la première moitié, elle recommence sans saut visible, d'où la boucle infinie.
// Décoratif pour les lecteurs d'écran (aria-hidden) : les métiers sont détaillés plus bas.
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import styles from './Marquee.module.css'

export default function Marquee({ words }) {
  const { pick } = useLanguage()
  if (words.length === 0) return null

  const loop = [...words, ...words]

  return (
    <div aria-hidden="true" className={styles.band}>
      <div className={styles.track}>
        {loop.map((word, index) => (
          <span key={index} className={styles.item}>
            <span>{pick(word)}</span>
            <span className={styles.star}>✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
