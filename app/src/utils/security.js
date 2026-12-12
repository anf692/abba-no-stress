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

// Lien WhatsApp : https://wa.me/ suivi des chiffres du numéro seulement.
// Le message facultatif est encodé pour ne rien pouvoir injecter dans l'adresse.
export function whatsappUrl(phone, message = '') {
  const digits = String(phone ?? '').replace(/\D/g, '')
  if (digits.length < 8) return null
  return message ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/${digits}`
}

// Lien e-mail : mailto: seulement si l'adresse a une forme valide
export function mailtoUrl(email) {
  const address = String(email ?? '').trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address) ? `mailto:${address}` : null
}
