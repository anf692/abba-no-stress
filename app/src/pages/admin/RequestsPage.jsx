// RequestsPage.jsx — Écran « Demandes » (/admin/demandes) : filtres par sujet avec compteurs,
// liste des demandes à gauche, détail de la demande choisie à droite.
// Toutes les demandes sont chargées une fois ; le filtre se fait ici, ce qui donne aussi les compteurs.
import { useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import AdminHeader from '../../components/layout/AdminHeader.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import SubjectTag from '../../components/ui/SubjectTag.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getRequests } from '../../services/adminService.js'
import { formatRequestDate } from '../../utils/format.js'
import RequestDetail from './RequestDetail.jsx'
import page from './AdminPage.module.css'
import styles from './RequestsPage.module.css'

const SUBJECTS = ['event', 'collab', 'press', 'other']
const loadAllRequests = (signal) => getRequests({}, signal)

export default function RequestsPage() {
  const { t, lang } = useLanguage()
  const location = useLocation()
  const { notify, dashboard } = useOutletContext()
  const { data: requests, isLoading, error, reload } = useApi(loadAllRequests)
  // "" = toutes les demandes ; sinon le sujet choisi
  const [subject, setSubject] = useState('')
  // Demande ouverte depuis l'accueil (Link avec state), sinon la première de la liste
  const [selectedId, setSelectedId] = useState(location.state?.requestId ?? null)
  const dateLabels = { today: t('admin.today'), yesterday: t('admin.yesterday') }

  const all = requests ?? []
  const visible = subject ? all.filter((request) => request.subject === subject) : all
  const selected = visible.find((request) => request.id === selectedId) ?? visible[0]

  // Une demande a changé de statut : on recharge la liste et le badge du menu
  function handleStatusChange() {
    reload()
    dashboard.reload()
  }

  const filters = [
    { value: '', label: t('admin.requests.all'), count: all.length },
    ...SUBJECTS.map((key) => ({
      value: key,
      label: t(`contact.subject.${key}`),
      count: all.filter((request) => request.subject === key).length,
    })),
  ]

  return (
    <>
      <AdminHeader kicker={t('admin.requests.kicker')} title={t('admin.requests.title')} />

      {isLoading && !requests && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {requests && (
        <>
          <div role="group" aria-label={t('admin.requests.filters')} className={styles.filters}>
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={styles.filter}
                aria-pressed={subject === filter.value}
                onClick={() => setSubject(filter.value)}
              >
                {filter.label} · {filter.count}
              </button>
            ))}
          </div>

          <div className={styles.layout}>
            <section aria-label={t('admin.requests.list')} className={`glass glass--strong ${styles.list}`}>
              {visible.length === 0 && <p className={page.empty}>{t('admin.requests.empty')}</p>}
              {visible.map((request) => (
                <button
                  key={request.id}
                  type="button"
                  className={styles.item}
                  aria-current={request.id === selected?.id ? 'true' : undefined}
                  onClick={() => setSelectedId(request.id)}
                >
                  <span className={styles.itemTop}>
                    <span className={styles.name}>
                      {request.status === 'new' && (
                        <span className={styles.dot} aria-label={t('admin.requests.unread')} role="img" />
                      )}
                      {request.fullName}
                    </span>
                    <span className={styles.date}>{formatRequestDate(request.createdAt, lang, dateLabels)}</span>
                  </span>
                  {request.summary && <span className={styles.summary}>{request.summary}</span>}
                  <SubjectTag subject={request.subject} />
                </button>
              ))}
            </section>

            {selected ? (
              <RequestDetail request={selected} notify={notify} onStatusChange={handleStatusChange} />
            ) : (
              visible.length > 0 && <p className={page.empty}>{t('admin.requests.choose')}</p>
            )}
          </div>
        </>
      )}
    </>
  )
}
