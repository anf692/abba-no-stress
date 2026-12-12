// authService.js — Connexion et déconnexion du back-office.
// Django garde la session dans un cookie httpOnly : ici on ne stocke aucun jeton.
import { client } from '../api/client.js'
import { AUTH_ENDPOINTS } from '../api/endpoints.js'
import { mapUser } from '../mappers/adminMappers.js'

// Utilisateur connecté. Si personne n'est connecté, l'API répond 401 (erreur levée).
export async function getCurrentUser(signal) {
  const data = await client.get(AUTH_ENDPOINTS.me, { signal })
  return mapUser(data)
}

// Connexion, puis on renvoie l'utilisateur connecté
export async function login(username, password) {
  await client.post(AUTH_ENDPOINTS.login, { username: username.trim(), password })
  return getCurrentUser()
}

export async function logout() {
  await client.post(AUTH_ENDPOINTS.logout)
}
