// SiteSections.jsx — Panneau « Sections du site » : un interrupteur par section
// (Agenda, Vidéos, Galerie, Partenaires). Chaque changement est enregistré tout de suite.
// site : données du site chargées par AdminLayout ; notify : affiche un toast.
import { useState } from 'react'
import Toggle from '../../components/ui/Toggle.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { updateSite } from '../../services/adminService.js'
import page from './AdminPage.module.css'
import styles from './SiteSections.module.css'

// Sections que l'on peut masquer, avec le texte du menu du site
const SECTIONS = [
  { key: 'agenda', textKey: 'nav.agenda' },
  { key: 'videos', textKey: 'nav.videos' },
  { key: 'gallery', textKey: 'nav.gallery' },
  { key: 'partners', textKey: 'nav.partners' },
]

export default function SiteSections({ site, notify }) {
  const { t } = useLanguage()
  // Sections renvoyées par le dernier enregistrement (sinon celles chargées au départ)
  const [saved, setSaved] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const sections = saved ?? site.data?.sections

  async function handleChange(key, isVisible) {
    setIsSaving(true)
    try {
      const updated = await updateSite({ sections: { ...sections, [key]: isVisible } })
      setSaved(updated.sections)
      notify(t('admin.dashboard.sectionsSaved'))
    } catch (error) {
      notify(t(error.message), 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section aria-labelledby="sections-title" className={`glass glass--strong ${page.panel}`}>
      <h2 id="sections-title" className={page.panelTitle}>
        {t('admin.dashboard.sections')}
      </h2>

      {sections && (
        <ul className={styles.list}>
          {SECTIONS.map((section) => (
            <li key={section.key} className={styles.row}>
              <span aria-hidden="true">{t(section.textKey)}</span>
              <Toggle
                label={t(section.textKey)}
                showLabel={false}
                checked={sections[section.key]}
                disabled={isSaving}
                onChange={(isVisible) => handleChange(section.key, isVisible)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
