// Profile.jsx — Section « Profil » : titre sur deux lignes, texte, parcours et statistiques.
// Une statistique inconnue (null) affiche « — » : on n'invente jamais de chiffre.
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import styles from './Profile.module.css'
import { useReveal } from '../../hooks/useReveal.js'

export default function Profile({ profile }) {
  const { t, pick } = useLanguage()
  const reveal = useReveal()

  return (
    <section id="profil" aria-labelledby="profile-title" className={`container ${styles.section}`}>
      <div ref={reveal} className={`reveal ${styles.intro}`}>
        <span className={styles.kicker}>{t('profile.kicker')}</span>
        {/* Le titre contient un retour à la ligne (\n) : white-space: pre-line l'affiche */}
        <h2 id="profile-title" className={styles.title}>
          {pick(profile.title)}
        </h2>
        <p className={styles.text}>{pick(profile.text)}</p>
      </div>

      <div className={styles.side}>
        {profile.timeline.map((step) => (
          <div key={step.name} ref={reveal} className={`reveal glass ${styles.step}`}>
            <span className={styles.stepName}>{step.name}</span>
            <span className={styles.stepRole}>{pick(step.role)}</span>
          </div>
        ))}

        <div className={styles.stats}>
          {profile.stats.map((stat) => (
            <div key={stat.key} ref={reveal} className={`reveal glass ${styles.stat}`}>
              <span className={styles.statValue}>
                {stat.value === null ? t('profile.statUnknown') : `${stat.value}${stat.suffix}`}
              </span>
              <span className={styles.statLabel}>{pick(stat.label)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
