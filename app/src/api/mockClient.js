// mockClient.js — Fait semblant d'être l'API Django.
// Mêmes fonctions que httpClient (get, post, patch, del, upload), mais les réponses
// viennent de mockRoutes.js, après une petite attente de 300 à 600 ms comme un vrai serveur.
import { routes } from './mockRoutes.js'
import { toApiError } from './httpClient.js'

function wait() {
  const delay = 300 + Math.random() * 300
  return new Promise((resolve) => setTimeout(resolve, delay))
}

async function request(method, path, { params = {}, body } = {}) {
  await wait()

  // On cherche la route qui correspond à la méthode et au chemin
  for (const [routeMethod, pattern, answer] of routes) {
    const match = path.match(pattern)
    if (routeMethod !== method || !match) continue

    // match[1] contient l'identifiant quand le chemin en a un (ex. /admin/events/1/)
    const { status, data } = answer({ params, body, id: Number(match[1]) })
    if (status >= 400) throw toApiError(status, data)
    // On renvoie une copie : l'interface ne peut pas modifier les données en mémoire par erreur
    return structuredClone(data)
  }

  throw toApiError(404, null)
}

export const mockClient = {
  get: (path, options) => request('GET', path, options),
  post: (path, body, options) => request('POST', path, { ...options, body }),
  patch: (path, body, options) => request('PATCH', path, { ...options, body }),
  del: (path, options) => request('DELETE', path, options),
  upload: (path, formData, options) => request('POST', path, { ...options, body: formData }),
}
