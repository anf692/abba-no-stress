// ContentForm.jsx — Formulaire des contenus du site : textes de présentation en FR et EN
// (avec compteur), contacts (WhatsApp, e-mail), liens des 5 réseaux, et barre d'enregistrement.
// Les valeurs sont « à plat » : roleFr, roleEn, titleFr… et un champ par réseau (instagram, tiktok…).
import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Field from '../../components/ui/Field.jsx'
import SegmentedControl from '../../components/ui/SegmentedControl.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useForm } from '../../hooks/useForm.js'
import { updateSite } from '../../services/adminService.js'
import {
  LIMITS,
  clean,
  requiredText,
  validateOptionalEmail,
  validateOptionalPhone,
  validateSocialUrl,
} from '../../utils/validators.js'
import SocialLinks from './SocialLinks.jsx'
import page from './AdminPage.module.css'
import styles from './ContentForm.module.css'

// Longueur conseillée du texte du profil : au-delà, un avertissement (pas une erreur)
const TEXT_ADVICE = 160
const LANGS = [
  { value: 'fr', label: 'FR' },
  { value: 'en', label: 'EN' },
]
// Textes traduits et leurs limites ; "role" + "Fr" donne le champ roleFr
const TEXT_LIMITS = { role: LIMITS.role, title: LIMITS.profileTitle, text: LIMITS.profileText }
const suffix = (lang) => (lang === 'fr' ? 'Fr' : 'En')

// Contenus du site → valeurs du formulaire
function siteToForm(site) {
  const values = { whatsapp: site.contact.whatsapp ?? '', email: site.contact.email ?? '' }
  for (const lang of ['fr', 'en']) {
    values[`role${suffix(lang)}`] = site.hero.role[lang]
    values[`title${suffix(lang)}`] = site.profile.title[lang]
    values[`text${suffix(lang)}`] = site.profile.text[lang]
  }
  for (const social of site.socials) values[social.platform] = social.url ?? ''
  return values
}

// Règles et limites de chaque champ (les réseaux dépendent de la liste reçue)
function buildRules(socials) {
  const rules = { whatsapp: validateOptionalPhone, email: validateOptionalEmail }
  const limits = { whatsapp: LIMITS.phone, email: LIMITS.email }
  for (const [name, limit] of Object.entries(TEXT_LIMITS)) {
    for (const lang of ['fr', 'en']) {
      rules[name + suffix(lang)] = (value) => requiredText(value, limit)
      limits[name + suffix(lang)] = limit
    }
  }
  for (const social of socials) {
    rules[social.platform] = (value) => validateSocialUrl(social.platform, value)
    // "network" sert au message : « Le lien doit mener à Instagram »
    limits[social.platform] = { ...LIMITS.link, network: social.label }
  }
  return { rules, limits }
}

export default function ContentForm({ site, notify, onSaved }) {
  const { t } = useLanguage()
  // Langue des textes modifiés (indépendante de la langue de l'interface)
  const [textLang, setTextLang] = useState('fr')
  const [{ rules, limits }] = useState(() => buildRules(site.socials))
  const form = useForm(siteToForm(site), rules, limits)
  const [isSaving, setIsSaving] = useState(false)
  const values = form.values
  const textLength = values[`text${suffix(textLang)}`].length

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault()
    if (isSaving) return
    const invalid = form.validate()
    if (invalid.length > 0) {
      // Erreurs seulement dans l'autre langue : on l'affiche pour les montrer
      const otherLang = textLang === 'fr' ? 'en' : 'fr'
      const isHidden = (name) => Object.keys(TEXT_LIMITS).some((field) => name === field + suffix(otherLang))
      if (invalid.every(isHidden)) setTextLang(otherLang)
      return
    }

    setIsSaving(true)
    const both = (name) => ({ fr: clean(values[`${name}Fr`]), en: clean(values[`${name}En`]) })
    try {
      await updateSite({
        hero: { role: both('role') },
        profile: { title: both('title'), text: both('text') },
        // Un champ vidé devient null : le site masque alors ce contact ou ce réseau
        contact: { whatsapp: clean(values.whatsapp) || null, email: clean(values.email) || null },
        socials: site.socials.map((social) => ({ ...social, url: clean(values[social.platform]) || null })),
      })
      notify(t('admin.content.saved'))
      onSaved()
    } catch (error) {
      form.showServerErrors(error.fieldErrors)
      notify(t(error.message), 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form ref={form.ref} className={styles.form} onSubmit={handleSubmit} noValidate>
      <section aria-labelledby="texts-title" className={`glass glass--strong ${page.panel} ${styles.texts}`}>
        <div className={page.panelHead}>
          <h2 id="texts-title" className={page.panelTitle}>
            {t('admin.content.texts')}
          </h2>
          <SegmentedControl label={t('admin.content.textLang')} options={LANGS} value={textLang} onChange={setTextLang} />
        </div>
        <Field id="content-role" label={t('admin.content.role')} lang={textLang} {...form.bind(`role${suffix(textLang)}`)} />
        <Field id="content-title" label={t('admin.content.profileTitle')} multiline rows="2" lang={textLang} {...form.bind(`title${suffix(textLang)}`)} />
        <Field id="content-text" label={t('admin.content.profileText')} multiline lang={textLang} {...form.bind(`text${suffix(textLang)}`)} />
        <p className={page.hint} aria-live="polite">
          {t(textLength > TEXT_ADVICE ? 'admin.content.counterOver' : 'admin.content.counter', { count: textLength, max: TEXT_ADVICE })}
        </p>
      </section>

      <div className={styles.side}>
        <section aria-labelledby="contact-title" className={`glass glass--strong ${page.panel}`}>
          <h2 id="contact-title" className={page.panelTitle}>
            {t('admin.content.contact')}
          </h2>
          <Field id="content-whatsapp" type="tel" label={t('admin.content.whatsapp')} placeholder="+221 7X XXX XX XX" {...form.bind('whatsapp')} />
          <Field id="content-email" type="email" label={t('admin.content.email')} placeholder="contact@…" {...form.bind('email')} />
        </section>

        <SocialLinks socials={site.socials} form={form} />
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
