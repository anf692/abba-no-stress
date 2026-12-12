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

// Adresse à mettre dans l'iframe d'une vidéo YouTube (version sans cookies).
// Les autres plateformes (TikTok, Instagram…) s'ouvrent dans un nouvel onglet : renvoie null.
export function youtubeEmbedUrl(url) {
  const safe = safeUrl(url)
  if (!safe || !safe.startsWith('https://')) return null
  const address = new URL(safe)
  const host = address.hostname.replace(/^www\.|^m\./, '')

  let videoId = null
  if (host === 'youtu.be') videoId = address.pathname.slice(1)
  if (host === 'youtube.com') {
    videoId = address.searchParams.get('v') || address.pathname.split('/shorts/')[1] || null
  }
  // Un identifiant YouTube ne contient que lettres, chiffres, - et _
  if (!videoId || !/^[\w-]{6,20}$/.test(videoId)) return null
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`
}

// Lien e-mail : mailto: seulement si l'adresse a une forme valide
export function mailtoUrl(email) {
  const address = String(email ?? '').trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address) ? `mailto:${address}` : null
}

// Plateforme d'une vidéo d'après son lien (https seulement) :
// "youtube", "tiktok", "instagram", "facebook", "snapchat", ou null si le site n'est pas reconnu
const VIDEO_SITES = {
  youtube: ['youtube.com', 'youtu.be'],
  tiktok: ['tiktok.com'],
  instagram: ['instagram.com'],
  facebook: ['facebook.com', 'fb.watch'],
  snapchat: ['snapchat.com'],
}

export function videoPlatform(url) {
  const found = Object.entries(VIDEO_SITES).find(([, sites]) => isHttpsOn(url, sites))
  return found ? found[0] : null
}

// Vrai si le lien est en https et mène à l'un des sites donnés.
// "www.youtube.com" et "m.youtube.com" comptent comme "youtube.com" ; "youtube.com.pirate.net" non.
export function isHttpsOn(url, sites) {
  try {
    const { protocol, hostname } = new URL(String(url ?? '').trim())
    if (protocol !== 'https:') return false
    return sites.some((site) => hostname === site || hostname.endsWith(`.${site}`))
  } catch {
    return false
  }
}

// Images acceptées dans le back-office : extension → type MIME.
// Pas de SVG : un SVG peut contenir du script.
const IMAGE_TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

// Vérifie un fichier avant l'envoi : extension ET type MIME autorisés, taille maximum (en Mo).
// Renvoie null si le fichier convient, sinon une clé de message ('errors.fileType'…).
export function checkFile(file, maxMegabytes) {
  if (!file) return 'errors.required'
  const extension = file.name.split('.').pop().toLowerCase()
  if (!IMAGE_TYPES[extension] || IMAGE_TYPES[extension] !== file.type) return 'errors.fileType'
  if (file.size > maxMegabytes * 1024 * 1024) return 'errors.fileSize'
  return null
}
