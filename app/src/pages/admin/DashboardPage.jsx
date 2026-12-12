// DashboardPage.jsx — Accueil du back-office (/admin) : 4 chiffres clés, dernières demandes,
// actions rapides et interrupteurs des sections visibles du site.
// Les chiffres viennent de AdminLayout (useOutletContext), déjà chargés pour le badge du menu.
import { Link, useOutletContext } from 'react-router-dom'
import AdminHeader from '../../components/layout/AdminHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { daysUntil, formatShortDate } from '../../utils/format.js'
import LatestRequests from './LatestRequests.jsx'
import SiteSections from './SiteSections.jsx'
import page from './AdminPage.module.css'
import styles from './DashboardPage.module.css'

// Un nombre, ou « — » s'il n'est pas connu
const show = (value) => (typeof value === 'number' ? value : '—')

export default function DashboardPage() {
  const { t, lang } = useLanguage()
  const { user } = useAuth()
  const { dashboard, site, notify } = useOutletContext()
  const stats = dashboard.data
  const next = stats?.nextEvent
  // « Abba No Stress » → « Bonjour Abba »
  const firstName = user.displayName.split(' ')[0]

  return (
    <>
      <AdminHeader kicker={t('admin.dashboard.hello', { name: firstName })} title={t('admin.dashboard.title')} />

      {dashboard.isLoading && !stats && <Loader />}
      {dashboard.error && <ErrorState error={dashboard.error} onRetry={dashboard.reload} />}

      {stats && (
        <div className={styles.stats}>
          <Link to="/admin/demandes" className={`glass glass--strong ${styles.stat}`}>
            <span className={styles.label}>{t('admin.dashboard.toTreat')}</span>
            <span className={styles.value}>{show(stats.unreadRequests)}</span>
            {stats.totalRequests !== null && (
              <span className={styles.detail}>{t('admin.dashboard.ofTotal', { total: stats.totalRequests })}</span>
            )}
          </Link>

          <Link to="/admin/agenda" className={`glass glass--strong ${styles.stat}`}>
            <span className={styles.label}>{t('admin.dashboard.nextEvent')}</span>
            <span className={styles.value}>
              {next ? t('admin.dashboard.daysLeft', { days: daysUntil(next.startsAt) }) : '—'}
            </span>
            <span className={styles.detail}>
              {next ? `${next.title} · ${formatShortDate(next.startsAt, lang)}` : t('admin.dashboard.noEvent')}
            </span>
          </Link>

          <div className={`glass glass--strong ${styles.stat}`}>
            <span className={styles.label}>{t('admin.dashboard.online')}</span>
            <span className={styles.value}>{show(stats.publishedEvents)}</span>
            {stats.draftEvents !== null && (
              <span className={styles.detail}>{t('admin.dashboard.drafts', { count: stats.draftEvents })}</span>
            )}
          </div>

          <div className={`glass glass--strong ${styles.stat}`}>
            <span className={styles.label}>{t('admin.dashboard.visits')}</span>
            <span className={styles.value}>{show(stats.siteVisits)}</span>
            {stats.siteVisits === null && <span className={styles.detail}>{t('admin.dashboard.visitsLater')}</span>}
          </div>
        </div>
      )}

      <div className={styles.columns}>
        <LatestRequests />

        <div className={styles.side}>
          <section aria-labelledby="quick-title" className={`glass glass--strong ${page.panel}`}>
            <h2 id="quick-title" className={page.panelTitle}>
              {t('admin.dashboard.quick')}
            </h2>
            <Button to="/admin/agenda" state={{ newEvent: true }} iconStart="plus" className={styles.quick}>
              {t('admin.dashboard.addEvent')}
            </Button>
            <Button to="/admin/medias" variant="outline" iconStart="upload" className={styles.quick}>
              {t('admin.dashboard.publishMedia')}
            </Button>
            <Button to="/admin/contenus" variant="outline" iconStart="lines" className={styles.quick}>
              {t('admin.dashboard.editTexts')}
            </Button>
          </section>

          <SiteSections site={site} notify={notify} />
        </div>
      </div>
    </>
  )
}
