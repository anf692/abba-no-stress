// HomePage.jsx — Page d'accueil : assemble les sections, rien d'autre.
// Phase 3 : les sections ne sont pas encore construites ; on affiche seulement
// l'état de chargement ou d'erreur des données du site. Elles arrivent en phase 4.
import { useOutletContext } from 'react-router-dom'
import ErrorState from '../components/ui/ErrorState.jsx'
import Loader from '../components/ui/Loader.jsx'
import styles from './HomePage.module.css'

export default function HomePage() {
  const site = useOutletContext()

  return (
    <main id="contenu" className={`container ${styles.main}`}>
      {site.isLoading && <Loader />}
      {site.error && <ErrorState error={site.error} onRetry={site.reload} />}
    </main>
  )
}
