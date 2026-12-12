// PublicLayout.jsx — Cadre du site public : barre de navigation, contenu de la page, pied de page.
// Il charge une seule fois les données du site (getSite) et les donne :
// - à Navbar et Footer par leurs props,
// - à la page affichée par <Outlet context={site} /> (lues avec useOutletContext()).
import { Outlet } from 'react-router-dom'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getSite } from '../../services/publicService.js'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'
import styles from './PublicLayout.module.css'

export default function PublicLayout() {
  const { t } = useLanguage()
  const site = useApi(getSite)

  return (
    <div id="top" className={styles.page}>
      {/* Premier élément atteint avec Tab : permet de sauter la navigation */}
      <a href="#contenu" className={styles.skipLink}>
        {t('nav.skip')}
      </a>
      <Navbar site={site.data} />
      <Outlet context={site} />
      <Footer site={site.data} />
    </div>
  )
}
