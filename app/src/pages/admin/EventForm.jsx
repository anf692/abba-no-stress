// EventForm.jsx — Formulaire d'un événement de l'Agenda : affiche, titre, sous-titres FR et EN,
// date, heure, lieu, lien billetterie, 3 tarifs, « Publier sur le site », « Mettre à la une »,
// puis « Supprimer » (avec confirmation) et « Enregistrer ».
// event = null : création d'un nouvel événement.
import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Field from '../../components/ui/Field.jsx'
import Toggle from '../../components/ui/Toggle.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useForm } from '../../hooks/useForm.js'
import { createEvent, deleteEvent, updateEvent } from '../../services/adminService.js'
import {
  LIMITS,
  checkLength,
  requiredText,
  validateDate,
  validateHttpsUrl,
  validatePrice,
  validateTime,
} from '../../utils/validators.js'
import { PRICE_LABELS, eventToForm, formToEvent } from './eventFormValues.js'
import PosterPicker from './PosterPicker.jsx'
import page from './AdminPage.module.css'
import styles from './EventForm.module.css'

const FORM_LIMITS = {
  title: LIMITS.title,
  subtitleFr: LIMITS.subtitle,
  subtitleEn: LIMITS.subtitle,
  place: LIMITS.place,
  ticketUrl: LIMITS.link,
}

export default function EventForm({ event, notify, onSaved }) {
  const { t, pick } = useLanguage()
  const [isSaving, setIsSaving] = useState(false)
  const form = useForm(
    eventToForm(event),
    {
      title: (value) => requiredText(value, LIMITS.title),
      subtitleFr: (value) => checkLength(value, LIMITS.subtitle),
      subtitleEn: (value) => checkLength(value, LIMITS.subtitle),
      // Un nouvel événement ne peut pas être dans le passé
      date: (value) => validateDate(value, !event),
      time: validateTime,
      place: (value) => requiredText(value, LIMITS.place),
      ticketUrl: validateHttpsUrl,
      price0: validatePrice,
      price1: validatePrice,
      price2: validatePrice,
    },
    FORM_LIMITS,
  )

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault()
    if (isSaving || form.validate().length > 0) return
    setIsSaving(true)
    try {
      const changes = formToEvent(form.values, event)
      const saved = event ? await updateEvent(event.id, changes) : await createEvent(changes)
      notify(t(event ? 'admin.agenda.saved' : 'admin.agenda.created'))
      onSaved(saved)
    } catch (error) {
      form.showServerErrors(error.fieldErrors)
      notify(t(error.message), 'error')
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm(t('admin.agenda.confirmDelete', { title: event.title }))) return
    setIsSaving(true)
    try {
      await deleteEvent(event.id)
      notify(t('admin.agenda.deleted'))
      onSaved(null)
    } catch (error) {
      notify(t(error.message), 'error')
      setIsSaving(false)
    }
  }

  return (
    <form ref={form.ref} className={`glass glass--strong ${styles.form}`} onSubmit={handleSubmit} noValidate>
      <PosterPicker event={event} notify={notify} />

      <Field id="event-title" label={t('admin.agenda.eventTitle')} {...form.bind('title')} />
      <div className={styles.row}>
        <Field id="event-subtitle-fr" label={t('admin.agenda.subtitleFr')} lang="fr" {...form.bind('subtitleFr')} />
        <Field id="event-subtitle-en" label={t('admin.agenda.subtitleEn')} lang="en" {...form.bind('subtitleEn')} />
      </div>
      <div className={styles.row}>
        <Field id="event-date" type="date" label={t('admin.agenda.date')} {...form.bind('date')} />
        <Field id="event-time" type="time" label={t('admin.agenda.time')} {...form.bind('time')} />
      </div>
      <Field id="event-place" label={t('admin.agenda.venue')} placeholder={t('admin.agenda.venueHint')} {...form.bind('place')} />
      <Field id="event-ticket" type="url" label={t('admin.agenda.ticketUrl')} placeholder="https://…" {...form.bind('ticketUrl')} />

      <div className={styles.prices}>
        {PRICE_LABELS.map((label, index) => (
          <Field
            key={label.fr}
            id={`event-price-${index}`}
            label={t('admin.agenda.price', { label: pick(event?.prices[index]?.label ?? label) })}
            inputMode="numeric"
            maxLength={12}
            {...form.bind(`price${index}`)}
          />
        ))}
      </div>

      <div className={styles.switches}>
        <Toggle label={t('admin.agenda.publish')} checked={form.values.isPublished} onChange={(on) => form.setValue('isPublished', on)} />
        <Toggle label={t('admin.agenda.feature')} checked={form.values.isFeatured} onChange={(on) => form.setValue('isFeatured', on)} />
      </div>

      <div className={styles.footer}>
        {event && (
          <Button variant="outline" iconStart="trash" className={page.adminButton} disabled={isSaving} onClick={handleDelete}>
            {t('admin.agenda.delete')}
          </Button>
        )}
        <Button type="submit" className={`${page.adminButton} ${styles.save}`} disabled={isSaving}>
          {isSaving ? t('admin.agenda.saving') : t('admin.agenda.save')}
        </Button>
      </div>
    </form>
  )
}
