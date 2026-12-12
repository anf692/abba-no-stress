// ContentForm.jsx — Formulaire des contenus du site : textes de présentation en FR et EN
// (avec compteur), contacts (WhatsApp, e-mail), liens des 5 réseaux, et barre d'enregistrement.
import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Field from '../../components/ui/Field.jsx'
import Icon from '../../components/ui/Icon.jsx'
import SegmentedControl from '../../components/ui/SegmentedControl.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { updateSite } from '../../services/adminService.js'
import page from './AdminPage.module.css'
import styles from './ContentForm.module.css'

// Longueur conseillée du texte du profil (maquette : « 160 conseillés au maximum »)
const TEXT_ADVICE = 160
const LANGS = [
  { value: 'fr', label: 'FR' },
  { value: 'en', label: 'EN' },
]

export default function ContentForm({ site, notify, onSaved }) {
  const { t } = useLanguage()
  // Langue des textes modifiés (indépendante de la langue de l'interface)
  const [textLang, setTextLang] = useState('fr')
  const [texts, setTexts] = useState({ role: site.hero.role, title: site.profile.title, text: site.profile.text })
  const [contact, setContact] = useState({ whatsapp: site.contact.whatsapp ?? '', email: site.contact.email ?? '' })
  const [socials, setSocials] = useState(site.socials.map((social) => ({ ...social, url: social.url ?? '' })))
  const [isSaving, setIsSaving] = useState(false)

  // Change un texte dans la langue choisie : texts.role.fr, texts.title.en…
  const bindText = (name) => ({
    value: texts[name][textLang],
    onChange: (event) => setTexts((current) => ({ ...current, [name]: { ...current[name], [textLang]: event.target.value } })),
  })
  const bindContact = (name) => ({
    value: contact[name],
    onChange: (event) => setContact((current) => ({ ...current, [name]: event.target.value })),
  })
  const setSocialUrl = (platform, url) =>
    setSocials((current) => current.map((social) => (social.platform === platform ? { ...social, url } : social)))

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault()
    setIsSaving(true)
    try {
      await updateSite({
        hero: { role: texts.role },
        profile: { title: texts.title, text: texts.text },
        // Un champ vidé redevient null : le site masque alors ce contact
        contact: { whatsapp: contact.whatsapp.trim() || null, email: contact.email.trim() || null },
        socials: socials.map((social) => ({ ...social, url: social.url.trim() || null })),
      })
      notify(t('admin.content.saved'))
      onSaved()
    } catch (error) {
      notify(t(error.message), 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <section aria-labelledby="texts-title" className={`glass glass--strong ${page.panel} ${styles.texts}`}>
        <div className={page.panelHead}>
          <h2 id="texts-title" className={page.panelTitle}>
            {t('admin.content.texts')}
          </h2>
          <SegmentedControl label={t('admin.content.textLang')} options={LANGS} value={textLang} onChange={setTextLang} />
        </div>
        <Field id="content-role" label={t('admin.content.role')} maxLength={120} lang={textLang} {...bindText('role')} />
        <Field id="content-title" label={t('admin.content.profileTitle')} multiline rows="2" maxLength={80} lang={textLang} {...bindText('title')} />
        <Field id="content-text" label={t('admin.content.profileText')} multiline maxLength={400} lang={textLang} {...bindText('text')} />
        <p className={page.hint} aria-live="polite">
          {t('admin.content.counter', { count: texts.text[textLang].length, max: TEXT_ADVICE })}
        </p>
      </section>

      <div className={styles.side}>
        <section aria-labelledby="contact-title" className={`glass glass--strong ${page.panel}`}>
          <h2 id="contact-title" className={page.panelTitle}>
            {t('admin.content.contact')}
          </h2>
          <Field id="content-whatsapp" type="tel" label={t('admin.content.whatsapp')} placeholder="+221 7X XXX XX XX" maxLength={20} {...bindContact('whatsapp')} />
          <Field id="content-email" type="email" label={t('admin.content.email')} placeholder="contact@…" maxLength={254} {...bindContact('email')} />
        </section>

        <section aria-labelledby="socials-title" className={`glass glass--strong ${page.panel}`}>
          <h2 id="socials-title" className={page.panelTitle}>
            {t('admin.content.socials')}
          </h2>
          {socials.map((social) => (
            <div key={social.platform} className={styles.social}>
              <span aria-hidden="true" className={styles.socialIcon}>
                <Icon name={social.platform} size={18} />
              </span>
              <label htmlFor={`social-${social.platform}`} className="visually-hidden">
                {t('admin.content.socialLink', { network: social.label })}
              </label>
              <input
                id={`social-${social.platform}`}
                type="url"
                className={styles.socialInput}
                placeholder={`https://${social.platform}.com/…`}
                maxLength={500}
                value={social.url}
                onChange={(event) => setSocialUrl(social.platform, event.target.value)}
              />
            </div>
          ))}
        </section>
      </div>

      <div className={`glass glass--strong ${styles.saveBar}`}>
        <p className={styles.saveHint}>{t('admin.content.saveHint')}</p>
        <Button href="/" target="_blank" rel="noopener noreferrer" variant="outline" className={page.adminButton}>
          {t('admin.content.preview')}
        </Button>
        <Button type="submit" className={page.adminButton} disabled={isSaving}>
          {isSaving ? t('admin.content.saving') : t('admin.content.save')}
        </Button>
      </div>
    </form>
  )
}
