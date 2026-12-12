// AdminLayout.jsx — Cadre du back-office : barre latérale à gauche, page à droite, toast en bas.
// Il charge deux données partagées par toutes les pages :
//   - les chiffres de l'accueil (dont le nombre de demandes à traiter, badge du menu)
//   - les contenus du site (logo, sections visibles, textes)
// Les pages les reçoivent avec useOutletContext(), ainsi que notify() pour afficher un toast.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Toast from '../ui/Toast.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getDashboard } from '../../services/adminService.js'
import { getSite } from '../../services/publicService.js'
import AdminSidebar from './AdminSidebar.jsx'
import styles from './AdminLayout.module.css'

// Durée d'affichage d'un toast (maquette : 2,4 s)
const TOAST_DURATION = 2400

export default function AdminLayout() {
  const dashboard = useApi(getDashboard)
  const site = useApi(getSite)
  const [toast, setToast] = useState({ message: '', tone: 'success' })
  const timerRef = useRef(null)

  // Affiche un message quelques secondes. tone : "success" ou "error"
  const notify = useCallback((message, tone = 'success') => {
    clearTimeout(timerRef.current)
    setToast({ message, tone })
    timerRef.current = setTimeout(() => setToast({ message: '', tone }), TOAST_DURATION)
  }, [])

  // On arrête le minuteur si on quitte le back-office
  useEffect(() => () => clearTimeout(timerRef.current), [])

  return (
    <div className={styles.admin}>
      {/* Formes décoratives en haut à droite */}
      <div aria-hidden="true" className={`${styles.shape} ${styles.sun}`} />
      <div aria-hidden="true" className={`${styles.shape} ${styles.circle}`} />

      <AdminSidebar logo={site.data?.logo} unread={dashboard.data?.unreadRequests} />

      <main id="contenu" className={styles.main}>
        <Outlet context={{ notify, dashboard, site }} />
      </main>

      <Toast message={toast.message} tone={toast.tone} />
    </div>
  )
}
