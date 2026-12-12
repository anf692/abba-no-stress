// ContactForm.jsx — Formulaire de demande : sujet, nom, téléphone ou e-mail, message.
// Les erreurs renvoyées par l'API (400) s'affichent sous le bon champ.
// La validation avant envoi et le délai de 30 s entre deux envois arrivent en phase 7.
import { useState } from 'react'
import Field from '../../components/ui/Field.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { sendContactRequest } from '../../services/publicService.js'
import styles from './Contact.module.css'
import { useReveal } from '../../hooks/useReveal.js'

const SUBJECTS = ['event', 'collab', 'press', 'other']
const EMPTY_FORM = { fullName: '', reach: '', message: '', website: '' }
const MESSAGE_MAX = 1000

export default function ContactForm({ subject, onSubjectChange }) {
  const { t } = useLanguage()
  const reveal = useReveal()
  const [form, setForm] = useState(EMPTY_FORM)
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')

  // Met à jour un champ ; un nouveau message efface « Demande envoyée »
  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    if (status === 'sent') setStatus('idle')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFieldErrors({})
    setFormError('')

    // Champ piège rempli = robot : on n'envoie rien mais on affiche le succès
    if (form.website) {
      setStatus('sent')
      return
    }

    setStatus('sending')
    try {
      await sendContactRequest({ subject, ...form })
      setForm(EMPTY_FORM)
      setStatus('sent')
    } catch (error) {
      setFieldErrors(error.fieldErrors ?? {})
      setFormError(error.fieldErrors?.non_field_errors || t(error.status === 400 ? 'contact.sendError' : error.message))
      setStatus('idle')
    }
  }

  return (
    <form ref={reveal} className={`reveal glass glass--strong ${styles.form}`} onSubmit={handleSubmit} noValidate>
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

      <Field
        id="contact-name"
        label={t('contact.fullName')}
        autoComplete="name"
        maxLength={80}
        value={form.fullName}
        onChange={(event) => updateField('fullName', event.target.value)}
        error={fieldErrors.full_name}
      />
      <Field
        id="contact-reach"
        label={t('contact.reach')}
        autoComplete="tel"
        placeholder="+221 / @"
        maxLength={254}
        value={form.reach}
        onChange={(event) => updateField('reach', event.target.value)}
        error={fieldErrors.reach}
      />
      <Field
        id="contact-message"
        label={t('contact.message')}
        multiline
        rows={4}
        placeholder={t(`contact.placeholder.${subject}`)}
        maxLength={MESSAGE_MAX}
        value={form.message}
        onChange={(event) => updateField('message', event.target.value)}
        error={fieldErrors.message}
      />
      <p className={styles.counter}>
        {form.message.length} / {MESSAGE_MAX}
      </p>

      {/* Champ piège : invisible pour les humains, les robots le remplissent */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) => updateField('website', event.target.value)}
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

      <button type="submit" className={styles.submit} disabled={status === 'sending'}>
        {status === 'sending' ? t('contact.sending') : t('contact.send')}
      </button>
    </form>
  )
}
