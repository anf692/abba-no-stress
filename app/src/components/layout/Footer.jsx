// Footer.jsx — Pied de page : logo, phrase, bouton, colonnes de liens,
// grand nom « Abba No Stress. » sur toute la largeur, puis copyright et « Haut de page ».
// Les 3 colonnes sont toujours affichées, comme sur la maquette. Rien n'est inventé :
// un réseau sans adresse est écrit sans lien, un contact à null affiche « — ».
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { mailtoUrl, whatsappUrl } from '../../utils/security.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import { visibleLinks } from './navLinks.js'
import styles from './Footer.module.css'
import { useReveal } from '../../hooks/useReveal.js'

export default function Footer({ site }) {
  const { t, pick } = useLanguage()
  const reveal = useReveal()
  const socials = site?.socials ?? []
  const email = mailtoUrl(site?.contact.email)
  const whatsapp = whatsappUrl(site?.contact.whatsapp)

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div ref={reveal} className={`reveal ${styles.intro}`}>
          {site?.logo && <img src={site.logo} alt="No Stress events" className={styles.logo} />}
          {site && <p className={styles.line}>{pick(site.footerLine)}</p>}
          <Button href="/#contact" icon="arrowUpRight" className={styles.cta}>
            {t('hero.book')}
          </Button>
        </div>

        <div ref={reveal} className={`reveal ${styles.columns}`}>
          <nav aria-label={t('footer.site')} className={styles.column}>
            <span className={styles.title}>{t('footer.site')}</span>
            {visibleLinks(site?.sections).map((link) => (
              <a key={link.id} href={link.href} className={styles.link}>
                {t(link.textKey)}
              </a>
            ))}
          </nav>

          {/* Ces deux colonnes attendent les données du site (pas de « — » pendant le chargement) */}
          {site && (
            <div className={styles.column}>
              <span className={styles.title}>{t('footer.follow')}</span>
              {socials.map((social) =>
                social.url ? (
                  <a key={social.platform} href={social.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                    {social.label}
                  </a>
                ) : (
                  <span key={social.platform} className={styles.link}>
                    {social.label}
                  </span>
                ),
              )}
            </div>
          )}

          {site && (
            <div className={styles.column}>
              <span className={styles.title}>{t('footer.contact')}</span>
              {email ? (
                <a href={email} className={styles.link}>{site.contact.email}</a>
              ) : (
                <span className={styles.link}>{t('footer.emailMissing')}</span>
              )}
              {whatsapp ? (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  {site.contact.whatsapp}
                </a>
              ) : (
                <span className={styles.link}>{t('footer.whatsappMissing')}</span>
              )}
            </div>
          )}
        </div>
      </div>

      <p className={styles.wordmark} aria-hidden="true">
        Abba No Stress<span className={styles.dot}>.</span>
      </p>

      <div className={styles.bottom}>
        <span>© 2026 Abba No Stress{site && ` · ${pick(site.city)}`}</span>
        <a href="#top" className={styles.toTop}>
          {t('footer.top')}
          <Icon name="arrowUp" size={16} strokeWidth={2} />
        </a>
      </div>
    </footer>
  )
}
