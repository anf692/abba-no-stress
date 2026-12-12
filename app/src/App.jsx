// App.jsx — Déclare les routes (adresses) du site, rien d'autre.
// Le back-office (/admin) a son propre fournisseur de connexion (AuthProvider) :
// le site public ne demande jamais qui est connecté.
import { Outlet, Route, Routes } from 'react-router-dom'
import AdminLayout from './components/layout/AdminLayout.jsx'
import PublicLayout from './components/layout/PublicLayout.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import AgendaPage from './pages/admin/AgendaPage.jsx'
import ContentPage from './pages/admin/ContentPage.jsx'
import DashboardPage from './pages/admin/DashboardPage.jsx'
import LoginPage from './pages/admin/LoginPage.jsx'
import MediaPage from './pages/admin/MediaPage.jsx'
import RequestsPage from './pages/admin/RequestsPage.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
      </Route>

      <Route
        path="/admin"
        element={
          <AuthProvider>
            <Outlet />
          </AuthProvider>
        }
      >
        <Route path="login" element={<LoginPage />} />
        {/* Tous les autres écrans demandent d'être connecté */}
        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="demandes" element={<RequestsPage />} />
          <Route path="agenda" element={<AgendaPage />} />
          <Route path="medias" element={<MediaPage />} />
          <Route path="contenus" element={<ContentPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
