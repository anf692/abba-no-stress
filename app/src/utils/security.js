// security.js — Protections contre les liens dangereux.
// Toute adresse venant de l'API ou d'une saisie passe par safeUrl avant d'aller dans un href ou un src.

const ALLOWED_PROTOCOLS = ['https:', 'http:', 'mailto:', 'tel:']

// Renvoie le lien s'il est sûr, sinon null.
// Acceptés : https, http, mailto, tel, et les chemins du site comme "/mock-media/logo.png".
// Refusés : "javascript:…", "data:…", "//autre-site.com"…
export function safeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') return null
  const url = value.trim()

  if (url.startsWith('/')) {
    // "//site.com" et "/\site.com" mènent en réalité vers un autre site
    return url.startsWith('//') || url.startsWith('/\\') ? null : url
  }

  try {
    return ALLOWED_PROTOCOLS.includes(new URL(url).protocol) ? url : null
  } catch {
    return null
  }
}
