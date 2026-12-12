// httpClient.js — Parle à la vraie API Django.
// Il ajoute à chaque requête : l'adresse de base, le JSON, les cookies de session,
// le jeton CSRF (pour POST, PATCH et DELETE) et un délai maximum de 15 secondes.
// En cas de problème, l'erreur a toujours la même forme : { status, message, fieldErrors }.
import { API_URL } from '../config/env.js'
import { AUTH_ENDPOINTS } from './endpoints.js'

const TIMEOUT_MS = 15000
const METHODS_WITH_CSRF = ['POST', 'PATCH', 'DELETE']

// Crée l'erreur unique de l'application (utilisée aussi par mockClient).
// - message : clé de traduction d'un message simple, jamais le détail technique
// - fieldErrors : erreurs 400 de Django rangées par champ, ex. { full_name: "Ce champ est obligatoire." }
export function toApiError(status, data) {
  let message = 'errors.generic'
  if (status === 0) message = 'errors.network'
  if (status === 429) message = 'errors.tooMany'

  const fieldErrors = {}
  if (status === 400 && data && typeof data === 'object') {
    for (const [field, messages] of Object.entries(data)) {
      fieldErrors[field] = Array.isArray(messages) ? messages[0] : String(messages)
    }
  }
  return { status, message, fieldErrors }
}

// Lit le cookie "csrftoken" posé par Django (null s'il n'existe pas encore)
function readCsrfToken() {
  const cookie = document.cookie.split('; ').find((item) => item.startsWith('csrftoken='))
  return cookie ? decodeURIComponent(cookie.slice('csrftoken='.length)) : null
}

// Ajoute les paramètres à l'adresse : { upcoming: true } donne "?upcoming=true"
function buildUrl(path, params = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.append(key, value)
  }
  const queryText = query.toString()
  return queryText ? `${API_URL}${path}?${queryText}` : `${API_URL}${path}`
}

async function request(method, path, { params, body, signal } = {}) {
  // On abandonne au bout de 15 s, ou si le composant qui a lancé la requête disparaît
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  signal?.addEventListener('abort', () => controller.abort())

  const isFile = body instanceof FormData
  const headers = { Accept: 'application/json' }
  if (body && !isFile) headers['Content-Type'] = 'application/json'

  try {
    if (METHODS_WITH_CSRF.includes(method)) {
      // La première fois, on demande à Django de poser le cookie csrftoken
      if (!readCsrfToken()) {
        await fetch(buildUrl(AUTH_ENDPOINTS.csrf), { credentials: 'include', signal: controller.signal })
      }
      headers['X-CSRFToken'] = readCsrfToken() ?? ''
    }

    const response = await fetch(buildUrl(path, params), {
      method,
      headers,
      credentials: 'include',
      body: body && !isFile ? JSON.stringify(body) : body,
      signal: controller.signal,
    })

    // Certaines réponses n'ont pas de contenu (ex. 204 après une suppression)
    const text = await response.text()
    let data = null
    try {
      data = text ? JSON.parse(text) : null
    } catch {
      data = null
    }

    if (!response.ok) throw toApiError(response.status, data)
    return data
  } catch (error) {
    // Erreur déjà au bon format : on la laisse passer
    if (error.status !== undefined) throw error
    // Sinon : réseau coupé, délai dépassé ou requête annulée
    throw toApiError(0, null)
  } finally {
    clearTimeout(timer)
  }
}

// Les 5 fonctions utilisées par les services. mockClient a exactement les mêmes.
export const httpClient = {
  get: (path, options) => request('GET', path, options),
  post: (path, body, options) => request('POST', path, { ...options, body }),
  patch: (path, body, options) => request('PATCH', path, { ...options, body }),
  del: (path, options) => request('DELETE', path, options),
  // Envoi de fichiers : formData est un objet FormData
  upload: (path, formData, options) => request('POST', path, { ...options, body: formData }),
}
