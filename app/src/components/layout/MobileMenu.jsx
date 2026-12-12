// MobileMenu.jsx — Panneau en verre ouvert par le bouton menu, par-dessus la page (mobile).
// Contient les liens des sections, le choix FR/EN et les réseaux d'Abba.
// Se ferme avec la touche Échap ou en choisissant un lien.
import { useEffect, useRef } from 'react'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import Icon from '../ui/Icon.jsx'
import SegmentedControl from '../ui/SegmentedControl.jsx'
import { LANGUAGES, visibleLinks } from './navLinks.js'
import styles from './MobileMenu.module.css'

export default function MobileMenu({ site, onClose }) {
  const { t, lang, setLang } = useLanguage()
  const panelRef = useRef(null)
  // Un réseau sans lien (null) n'est pas affiché
  const socials = (site?.socials ?? []).filter((social) => social.url)

  // À l'ouverture, le focus va sur le premier lien (navigation au clavier)
  useEffect(() => {
    panelRef.current?.querySelector('a')?.focus()
  }, [])

  // Touche Échap : on ferme et le focus revient sur le bouton menu
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose(true)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div id="mobile-menu" ref={panelRef} className={`glass glass--strong ${styles.panel}`}>
      {visibleLinks(site?.sections, true).map((link) => (
        <a key={link.id} href={link.href} className={styles.link} onClick={() => onClose()}>
          {t(link.textKey)}
        </a>
      ))}

      <div className={styles.langRow}>
        <span className={styles.langLabel}>{t('nav.language')}</span>
        <SegmentedControl label={t('nav.language')} options={LANGUAGES} value={lang} onChange={setLang} size="md" />
      </div>

      {socials.length > 0 && (
        <div className={styles.socials}>
          {socials.map((social) => (
            <a
              key={social.platform}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className={styles.social}
            >
              <Icon name={social.platform} size={20} strokeWidth={1.6} />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
