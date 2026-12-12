// ContentPage.jsx — Écran « Contenus du site » (/admin/contenus).
// Attend que les contenus du site soient chargés (par AdminLayout), puis affiche le formulaire.
import { useOutletContext } from 'react-router-dom'
import AdminHeader from '../../components/layout/AdminHeader.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import ContentForm from './ContentForm.jsx'

export default function ContentPage() {
  const { t } = useLanguage()
  const { site, notify } = useOutletContext()

  return (
    <>
      <AdminHeader kicker={t('admin.content.kicker')} title={t('admin.content.title')} />
      {site.isLoading && !site.data && <Loader />}
      {site.error && <ErrorState error={site.error} onRetry={site.reload} />}
      {site.data && <ContentForm site={site.data} notify={notify} onSaved={site.reload} />}
    </>
  )
}
