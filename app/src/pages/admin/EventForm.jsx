// EventForm.jsx — Formulaire d'un événement de l'Agenda : affiche, titre, sous-titre, date,
// heure, lieu, lien billetterie, 3 tarifs, « Publier sur le site », « Mettre à la une »,
// puis « Supprimer » (avec confirmation) et « Enregistrer ».
// event = null : création d'un nouvel événement.
import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Field from '../../components/ui/Field.jsx'
import Toggle from '../../components/ui/Toggle.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { createEvent, deleteEvent, updateEvent } from '../../services/adminService.js'
import { PRICE_LABELS, eventToForm, formToEvent } from './eventFormValues.js'
import PosterPicker from './PosterPicker.jsx'
import page from './AdminPage.module.css'
import styles from './EventForm.module.css'

export default function EventForm({ event, notify, onSaved }) {
  const { t, pick } = useLanguage()
  const [form, setForm] = useState(() => eventToForm(event))
  const [isSaving, setIsSaving] = useState(false)

  // Change un champ du formulaire
  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))
  const setPrice = (index, value) =>
    setForm((current) => ({ ...current, prices: current.prices.map((price, i) => (i === index ? value : price)) }))

  // Props communes des champs texte : valeur et mise à jour
  const bind = (name) => ({ value: form[name], onChange: (changeEvent) => setField(name, changeEvent.target.value) })

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault()
    setIsSaving(true)
    try {
      const changes = formToEvent(form, event)
      const saved = event ? await updateEvent(event.id, changes) : await createEvent(changes)
      notify(t(event ? 'admin.agenda.saved' : 'admin.agenda.created'))
      onSaved(saved)
    } catch (error) {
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
    <form className={`glass glass--strong ${styles.form}`} onSubmit={handleSubmit} noValidate>
      <PosterPicker event={event} notify={notify} />

      <Field id="event-title" label={t('admin.agenda.eventTitle')} maxLength={120} {...bind('title')} />
      <Field id="event-subtitle" label={t('admin.agenda.subtitle')} maxLength={160} {...bind('subtitle')} />
      <div className={styles.row}>
        <Field id="event-date" type="date" label={t('admin.agenda.date')} {...bind('date')} />
        <Field id="event-time" type="time" label={t('admin.agenda.time')} {...bind('time')} />
      </div>
      <Field
        id="event-place"
        label={t('admin.agenda.venue')}
        placeholder={t('admin.agenda.venueHint')}
        maxLength={200}
        {...bind('place')}
      />
      <Field id="event-ticket" type="url" label={t('admin.agenda.ticketUrl')} maxLength={500} {...bind('ticketUrl')} />

      <div className={styles.prices}>
        {PRICE_LABELS.map((label, index) => (
          <Field
            key={label.fr}
            id={`event-price-${index}`}
            label={t('admin.agenda.price', { label: pick(event?.prices[index]?.label ?? label) })}
            inputMode="numeric"
            maxLength={12}
            value={form.prices[index]}
            onChange={(changeEvent) => setPrice(index, changeEvent.target.value)}
          />
        ))}
      </div>

      <div className={styles.switches}>
        <Toggle label={t('admin.agenda.publish')} checked={form.isPublished} onChange={(on) => setField('isPublished', on)} />
        <Toggle label={t('admin.agenda.feature')} checked={form.isFeatured} onChange={(on) => setField('isFeatured', on)} />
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
