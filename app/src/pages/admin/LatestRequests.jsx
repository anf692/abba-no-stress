// LatestRequests.jsx — Panneau « Dernières demandes » de l'accueil du back-office.
// Affiche les 3 plus récentes ; un clic ouvre la demande dans l'écran Demandes.
import { Link } from 'react-router-dom'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import SubjectTag from '../../components/ui/SubjectTag.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getRequests } from '../../services/adminService.js'
import { formatRequestDate } from '../../utils/format.js'
import page from './AdminPage.module.css'
import styles from './LatestRequests.module.css'

// Toutes les demandes, sans filtre (fonction fixe : useApi ne recharge pas à chaque affichage)
const loadAllRequests = (signal) => getRequests({}, signal)

// « Awa Ndiaye » → « AN »
const initials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

export default function LatestRequests() {
  const { t, lang } = useLanguage()
  const { data: requests, isLoading, error, reload } = useApi(loadAllRequests)
  const dateLabels = { today: t('admin.today'), yesterday: t('admin.yesterday') }

  return (
    <section aria-labelledby="latest-title" className={`glass glass--strong ${page.panel} ${styles.panel}`}>
      <div className={`${page.panelHead} ${styles.head}`}>
        <h2 id="latest-title" className={page.panelTitle}>
          {t('admin.dashboard.latest')}
        </h2>
        <Link to="/admin/demandes" className={page.textLink}>
          {t('admin.dashboard.seeAll')}
        </Link>
      </div>

      {isLoading && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {requests && requests.length === 0 && <p className={page.empty}>{t('admin.dashboard.noRequests')}</p>}

      {requests && requests.length > 0 && (
        <ul className={styles.list}>
          {requests.slice(0, 3).map((request) => (
            <li key={request.id}>
              <Link to="/admin/demandes" state={{ requestId: request.id }} className={styles.row}>
                <span aria-hidden="true" className={styles.avatar}>
                  {initials(request.fullName)}
                </span>
                <span className={styles.who}>
                  <span className={styles.name}>{request.fullName}</span>
                  {request.summary && <span className={styles.summary}>{request.summary}</span>}
                </span>
                <SubjectTag subject={request.subject} />
                <span className={styles.date}>{formatRequestDate(request.createdAt, lang, dateLabels)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
