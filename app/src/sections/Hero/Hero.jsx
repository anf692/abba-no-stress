// Hero.jsx — Premier écran : grand nom « Abba No Stress. » derrière la photo détourée,
// formes colorées, étiquette « Kakatar · TFM » (desktop), carte d'identité et boutons (desktop).
// Animations : entrée en décalé (.enter), formes qui flottent (.float),
// et effets au défilement dans Hero.module.css (le nom s'efface, la photo recule).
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
      {/* animationDelay négatif : les formes ne bougent pas toutes en même temps */}
      <div aria-hidden="true" className={`float ${styles.shape} ${styles.sun}`} />
      <div aria-hidden="true" className={`float ${styles.shape} ${styles.circle}`} style={{ animationDelay: '-5s' }} />
      <div aria-hidden="true" className={`float ${styles.shape} ${styles.square}`} style={{ animationDelay: '-3s' }} />

      {/* Le bloc extérieur fait l'entrée, l'élément intérieur fait l'effet au défilement */}
      <div className={`enter ${styles.nameBox}`}>
        <h1 className={styles.name}>
          Abba
          <br />
          No Stress<span className={styles.dot}>.</span>
        </h1>
      </div>

      {site.hero.portrait && (
        <div className={`enter ${styles.portraitBox}`} style={{ animationDelay: '.15s' }}>
          <img src={site.hero.portrait} alt={site.artistName} className={styles.portrait} />
        </div>
      )}

      {site.hero.badge && (
        <div className={`enter glass glass--strong ${styles.badge}`} style={{ animationDelay: '.5s' }}>
          <span aria-hidden="true" className={styles.live} />
          {site.hero.badge}
        </div>
      )}

      <div className={styles.cards}>
        <div className={`enter glass glass--strong ${styles.identity}`} style={{ animationDelay: '.35s' }}>
          {site.logo && <img src={site.logo} alt="No Stress events" className={styles.logo} />}
          <div className={styles.identityText}>
            <span className={styles.legalName}>
              {site.legalName} · {city}
            </span>
            <span className={styles.role}>{pick(site.hero.role)}</span>
          </div>
        </div>

        <div className={`enter glass glass--strong ${styles.actions}`} style={{ animationDelay: '.45s' }}>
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
