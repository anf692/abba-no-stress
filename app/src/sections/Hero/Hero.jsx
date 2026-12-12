// Hero.jsx — Premier écran : grand nom « Abba No Stress. » derrière la photo détourée,
// formes colorées, étiquette « Kakatar · TFM » (desktop), carte d'identité et boutons (desktop).
// Les effets au défilement sont ajoutés en phase 5.
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import styles from './Hero.module.css'

export default function Hero({ site, onChooseSubject }) {
  const { t, pick } = useLanguage()
  // "Dakar, Sénégal" → "Dakar" : on garde seulement la ville
  const city = pick(site.city).split(',')[0]

  return (
    <header className={styles.hero}>
      <div aria-hidden="true" className={`${styles.shape} ${styles.sun}`} />
      <div aria-hidden="true" className={`${styles.shape} ${styles.circle}`} />
      <div aria-hidden="true" className={`${styles.shape} ${styles.square}`} />

      <h1 className={styles.name}>
        Abba
        <br />
        No Stress<span className={styles.dot}>.</span>
      </h1>

      {site.hero.portrait && (
        <img src={site.hero.portrait} alt={site.artistName} className={styles.portrait} />
      )}

      {site.hero.badge && (
        <div className={`glass glass--strong ${styles.badge}`}>
          <span aria-hidden="true" className={styles.live} />
          {site.hero.badge}
        </div>
      )}

      <div className={styles.cards}>
        <div className={`glass glass--strong ${styles.identity}`}>
          {site.logo && <img src={site.logo} alt="No Stress events" className={styles.logo} />}
          <div className={styles.identityText}>
            <span className={styles.legalName}>
              {site.legalName} · {city}
            </span>
            <span className={styles.role}>{pick(site.hero.role)}</span>
          </div>
        </div>

        <div className={`glass glass--strong ${styles.actions}`}>
          <Button href="/#contact" icon="arrowUpRight" onClick={() => onChooseSubject('event')}>
            {t('hero.book')}
          </Button>
          <Button href="/#videos" variant="secondary">
            <Icon name="play" size={16} />
            {t('hero.watch')}
          </Button>
        </div>
      </div>
    </header>
  )
}
