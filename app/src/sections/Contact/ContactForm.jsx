// ContactForm.jsx — Formulaire de demande : sujet, nom, téléphone ou e-mail, message.
// Vérifié avant l'envoi (validators.js) ; les erreurs renvoyées par l'API (400) s'affichent sous le bon champ.
// Anti-spam : champ piège caché, bouton bloqué pendant l'envoi puis 30 s après un succès.
import { useState } from 'react'
import Field from '../../components/ui/Field.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useCooldown } from '../../hooks/useCooldown.js'
import { useForm } from '../../hooks/useForm.js'
import { useReveal } from '../../hooks/useReveal.js'
import { sendContactRequest } from '../../services/publicService.js'
import { LIMITS, clean, validateMessage, validateName, validateReach, validateSubject } from '../../utils/validators.js'
import styles from './Contact.module.css'

const SUBJECTS = ['event', 'collab', 'press', 'other']
const EMPTY_FORM = { fullName: '', reach: '', message: '' }
const RULES = { fullName: validateName, reach: validateReach, message: validateMessage }
const COOLDOWN_SECONDS = 30

export default function ContactForm({ subject, onSubjectChange }) {
  const { t } = useLanguage()
  const reveal = useReveal()
  const form = useForm(EMPTY_FORM, RULES, LIMITS)
  const cooldown = useCooldown()
  const [website, setWebsite] = useState('') // champ piège
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [formError, setFormError] = useState('')

  // Le formulaire a deux usages de ref : l'apparition au défilement et le focus sur les erreurs
  const setFormElement = (element) => {
    reveal(element)
    form.ref(element)
  }

  // Un nouveau message efface « Demande envoyée »
  const bind = (name) => ({
    ...form.bind(name),
    onChange: (event) => {
      form.setValue(name, event.target.value)
      if (status === 'sent') setStatus('idle')
    },
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (status === 'sending' || cooldown.secondsLeft > 0) return
    if (validateSubject(subject) || form.validate().length > 0) return

    // Champ piège rempli = robot : on n'envoie rien mais on affiche le succès
    if (website) {
      setStatus('sent')
      return
    }

    setStatus('sending')
    try {
      const { fullName, reach, message } = form.values
      await sendContactRequest({ subject, fullName: clean(fullName), reach: clean(reach), message: clean(message) })
      form.reset()
      setStatus('sent')
      cooldown.start(COOLDOWN_SECONDS)
    } catch (error) {
      form.showServerErrors(error.fieldErrors)
      const general = error.fieldErrors?.non_field_errors || error.fieldErrors?.detail
      setFormError(general || t(error.status === 400 ? 'contact.sendError' : error.message))
      setStatus('idle')
    }
  }

  // Texte du bouton : envoi en cours, délai d'attente, ou « Envoyer ma demande »
  let buttonText = t('contact.send')
  if (status === 'sending') buttonText = t('contact.sending')
  else if (cooldown.secondsLeft > 0) buttonText = t('contact.wait', { seconds: cooldown.secondsLeft })

  return (
    <form ref={setFormElement} className={`reveal glass glass--strong ${styles.form}`} onSubmit={handleSubmit} noValidate>
      <fieldset className={styles.subjects}>
        <legend className={styles.legend}>{t('contact.subjectLabel')}</legend>
        <div className={styles.subjectList}>
          {SUBJECTS.map((key) => (
            <button
              key={key}
              type="button"
              className={styles.subject}
              aria-pressed={subject === key}
              onClick={() => onSubjectChange(key)}
            >
              {t(`contact.subject.${key}`)}
            </button>
          ))}
        </div>
      </fieldset>

      <Field id="contact-name" label={t('contact.fullName')} autoComplete="name" {...bind('fullName')} />
      <Field id="contact-reach" label={t('contact.reach')} autoComplete="tel" placeholder="+221 / @" {...bind('reach')} />
      <Field
        id="contact-message"
        label={t('contact.message')}
        multiline
        rows={4}
        placeholder={t(`contact.placeholder.${subject}`)}
        {...bind('message')}
      />
      <p className={styles.counter}>
        {form.values.message.length} / {LIMITS.message.max}
      </p>

      {/* Champ piège : invisible pour les humains, les robots le remplissent */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
      <p className={styles.success} role="status">
        {status === 'sent' ? t('contact.sent') : ''}
      </p>

      <button type="submit" className={styles.submit} disabled={status === 'sending' || cooldown.secondsLeft > 0}>
        {buttonText}
      </button>
    </form>
  )
}
