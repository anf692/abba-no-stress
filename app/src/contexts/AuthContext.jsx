// AuthContext.jsx — Utilisateur connecté au back-office.
// Utilisé seulement sous /admin : le site public ne demande jamais qui est connecté.
// Aucun jeton stocké ici : Django garde la session dans un cookie httpOnly.
import { createContext, useContext, useEffect, useState } from 'react'
import * as authService from '../services/authService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // true tant qu'on ne sait pas encore si quelqu'un est connecté
  const [isChecking, setIsChecking] = useState(true)

  // Au chargement : y a-t-il déjà une session ouverte ?
  useEffect(() => {
    authService
      .getCurrentUser()
      .then((currentUser) => setUser(currentUser))
      .catch(() => setUser(null))
      .finally(() => setIsChecking(false))
  }, [])

  // Session expirée (une réponse 401, voir api/client.js) : on oublie l'utilisateur,
  // ProtectedRoute renvoie alors à la page de connexion
  useEffect(() => {
    const forget = () => setUser(null)
    window.addEventListener('session-expired', forget)
    return () => window.removeEventListener('session-expired', forget)
  }, [])

  async function login(username, password) {
    const currentUser = await authService.login(username, password)
    setUser(currentUser)
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, isChecking, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// À utiliser dans un composant : const { user, login, logout } = useAuth()
export function useAuth() {
  return useContext(AuthContext)
}
