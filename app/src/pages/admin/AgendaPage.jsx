// AgendaPage.jsx — Écran « Agenda » (/admin/agenda) : liste des événements à gauche
// (bouton « Nouvel événement » au-dessus), formulaire de l'événement choisi à droite.
import { useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import AdminHeader from '../../components/layout/AdminHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getAdminEvents } from '../../services/adminService.js'
import EventForm from './EventForm.jsx'
import page from './AdminPage.module.css'
import styles from './AgendaPage.module.css'

// "2026-12-19T18:00:00Z" → { day: "19", month: "DÉC." } (Dakar est à l'heure UTC toute l'année)
function dateBox(isoDate, lang) {
  if (!isoDate) return { day: '—', month: '' }
  const date = new Date(isoDate)
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US'
  return {
    day: String(date.getUTCDate()),
    month: date.toLocaleDateString(locale, { month: 'short', timeZone: 'UTC' }).toUpperCase(),
  }
}

export default function AgendaPage() {
  const { t, lang } = useLanguage()
  const location = useLocation()
  const { notify, dashboard } = useOutletContext()
  const { data: events, isLoading, error, reload } = useApi(getAdminEvents)
  // Venu de « Ajouter un événement » (accueil) : on ouvre directement un formulaire vide
  const [isCreating, setIsCreating] = useState(location.state?.newEvent === true)
  const [selectedId, setSelectedId] = useState(null)

  const list = events ?? []
  const selected = isCreating ? null : (list.find((event) => event.id === selectedId) ?? list[0] ?? null)

  // Après un enregistrement ou une suppression : on recharge la liste et les chiffres de l'accueil
  function handleSaved(savedEvent) {
    setIsCreating(false)
    setSelectedId(savedEvent ? savedEvent.id : null)
    reload()
    dashboard.reload()
  }

  return (
    <>
      <AdminHeader kicker={t('admin.agenda.kicker')} title={t('admin.agenda.title')} />

      {isLoading && !events && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {events && (
        <div className={styles.layout}>
          <div className={styles.side}>
            <Button iconStart="plus" className={`${page.adminButton} ${styles.new}`} onClick={() => setIsCreating(true)}>
              {t('admin.agenda.new')}
            </Button>

            {list.length === 0 && <p className={page.empty}>{t('admin.agenda.empty')}</p>}
            <ul aria-label={t('admin.agenda.list')} className={styles.list}>
              {list.map((event) => {
                const box = dateBox(event.startsAt, lang)
                return (
                  <li key={event.id}>
                    <button
                      type="button"
                      className={`glass glass--strong ${styles.event}`}
                      aria-current={event.id === selected?.id ? 'true' : undefined}
                      onClick={() => {
                        setIsCreating(false)
                        setSelectedId(event.id)
                      }}
                    >
                      <span className={styles.dateBox}>
                        <span className={styles.day}>{box.day}</span>
                        <span className={styles.month}>{box.month}</span>
                      </span>
                      <span className={styles.text}>
                        <span className={styles.title}>{event.title}</span>
                        <span className={styles.venue}>{[event.venue, event.city].filter(Boolean).join(', ')}</span>
                      </span>
                      {event.isFeatured && <span className={styles.featured}>{t('admin.agenda.featured')}</span>}
                      {!event.isPublished && <span className={styles.draft}>{t('admin.agenda.draft')}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {(isCreating || selected) && (
            // key : le formulaire repart de zéro quand on change d'événement
            <EventForm key={selected?.id ?? 'new'} event={selected} notify={notify} onSaved={handleSaved} />
          )}
        </div>
      )}
    </>
  )
}
