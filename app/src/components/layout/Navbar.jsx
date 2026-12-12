// Navbar.jsx — Barre de navigation en verre, collée en haut de la page.
// Desktop : logo, liens, FR/EN, thème, bouton Contact.
// Mobile (≤ 760 px) : logo, thème et bouton menu qui ouvre MobileMenu par-dessus la page.
import { useCallback, useState } from 'react'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import Button from '../ui/Button.jsx'
import IconButton from '../ui/IconButton.jsx'
import SegmentedControl from '../ui/SegmentedControl.jsx'
import MobileMenu from './MobileMenu.jsx'
import { LANGUAGES, visibleLinks } from './navLinks.js'
import styles from './Navbar.module.css'

export default function Navbar({ site }) {
  const { t, lang, setLang } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Ferme le menu ; avec la touche Échap, le focus revient sur le bouton menu
  const closeMenu = useCallback((returnFocus = false) => {
    setIsMenuOpen(false)
    if (returnFocus) document.getElementById('menu-button')?.focus()
  }, [])

  return (
    <nav aria-label={t('nav.label')} className={styles.nav}>
      <div className={`glass ${styles.bar}`}>
        <a href="/#top" className={styles.logoLink} aria-label="Abba No Stress">
          {site?.logo && <img src={site.logo} alt="" className={styles.logo} />}
        </a>

        {visibleLinks(site?.sections).map((link) => (
          <a key={link.id} href={link.href} className={styles.link}>
            {t(link.textKey)}
          </a>
        ))}

        <div className={styles.controls}>
          <div className={`${styles.desktopOnly} ${styles.lang}`}>
            <SegmentedControl label={t('nav.language')} options={LANGUAGES} value={lang} onChange={setLang} />
          </div>
          <IconButton
            label={t(theme === 'dark' ? 'nav.themeToLight' : 'nav.themeToDark')}
            icon={theme === 'dark' ? 'sun' : 'moon'}
            onClick={toggleTheme}
          />
          <Button href="/#contact" size="sm" className={`${styles.desktopOnly} ${styles.contact}`}>
            {t('nav.contact')}
          </Button>
          <div className={styles.mobileOnly}>
            <IconButton
              id="menu-button"
              variant="inverse"
              label={t('nav.menu')}
              icon={isMenuOpen ? 'close' : 'menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            />
          </div>
        </div>
      </div>

      {isMenuOpen && <MobileMenu site={site} onClose={closeMenu} />}
    </nav>
  )
}
