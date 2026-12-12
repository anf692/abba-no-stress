// Partners.jsx — Section « Partenaires » : deux rangées de logos qui défilent en sens opposés,
// avec une pause au survol.
// La 2e rangée commence au milieu de la liste pour que les deux rangées ne soient pas identiques.
// Chaque rangée est écrite deux fois à la suite pour boucler sans saut.
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import SectionHeading from '../../components/ui/SectionHeading.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getPartners } from '../../services/publicService.js'
import styles from './Partners.module.css'
import { useReveal } from '../../hooks/useReveal.js'

// Un logo : l'image si elle existe, sinon le nom du partenaire.
// isCopy : logo de la copie qui sert à boucler ; son lien ne reçoit pas le focus clavier.
function Logo({ partner, isCopy }) {
  const content = partner.logo ? (
    <img src={partner.logo} alt={partner.name} className={styles.image} loading="lazy" />
  ) : (
    <span>{partner.name}</span>
  )

  if (partner.url) {
    return (
      <a
        href={partner.url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isCopy ? -1 : undefined}
        className={`glass ${styles.logo}`}
      >
        {content}
      </a>
    )
  }
  return <div className={`glass ${styles.logo}`}>{content}</div>
}

export default function Partners() {
  const { t } = useLanguage()
  const reveal = useReveal()
  const { data: partners, isLoading, error, reload } = useApi(getPartners)

  if (partners && partners.length === 0) return null

  const half = Math.floor((partners?.length ?? 0) / 2)
  const rows = partners && [partners, [...partners.slice(half), ...partners.slice(0, half)]]

  return (
    <section id="partenaires" aria-labelledby="partners-title" className={`container ${styles.section}`}>
      <SectionHeading id="partners-title" title={t('partners.title')} className={styles.heading} />

      {isLoading && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {rows && (
        <div ref={reveal} className={`reveal ${styles.rows}`}>
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className={`${styles.row} ${rowIndex === 1 ? styles.reverse : ''}`}>
              {[...row, ...row].map((partner, index) => (
                // La copie (2e moitié) est cachée aux lecteurs d'écran pour ne pas lire les logos deux fois
                <div key={index} aria-hidden={index >= row.length ? 'true' : undefined} className={styles.slot}>
                  <Logo partner={partner} isCopy={index >= row.length} />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
