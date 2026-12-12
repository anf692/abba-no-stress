// ProtectedRoute.jsx — Garde du back-office : laisse passer seulement un utilisateur connecté.
// Personne de connecté → redirection vers /admin/login, en retenant la page demandée
// pour y revenir après la connexion.
import { Navigate, useLocation } from 'react-router-dom'
import Loader from '../components/ui/Loader.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function ProtectedRoute({ children }) {
  const { user, isChecking } = useAuth()
  const location = useLocation()

  // On ne sait pas encore si une session est ouverte : on patiente
  if (isChecking) return <Loader />

  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />

  return children
}
