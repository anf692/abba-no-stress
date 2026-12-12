// validators.js — Règles des formulaires (voir 07-regles/VALIDATION.md).
// Chaque règle reçoit une valeur et renvoie null si elle est valide, sinon une clé de message
// à traduire avec t() : 'errors.required', 'errors.tooShort'…
// Ces règles guident l'utilisateur ; Django revérifie tout de son côté.
import { isHttpsOn, videoPlatform } from './security.js'

// Longueurs autorisées. Elles servent aussi au maxLength des champs et aux messages
// « {min} caractères minimum » / « {max} caractères maximum ».
export const LIMITS = {
  fullName: { min: 2, max: 80 },
  reach: { max: 254 },
  message: { min: 10, max: 1000 },
  username: { min: 3, max: 150 },
  password: { max: 128 },
  title: { min: 2, max: 80 },
  subtitle: { max: 80 },
  place: { min: 2, max: 120 },
  link: { max: 500 },
  partnerName: { min: 2, max: 80 },
  role: { max: 120 },
  profileTitle: { max: 60 },
  profileText: { max: 400 },
  phone: { max: 20 },
  email: { max: 254 },
}

// Nettoie un texte avant de le vérifier ou de l'envoyer :
// espaces retirés au début et à la fin, espaces répétés réduits à un seul (les retours à la ligne restent)
export const clean = (value) => String(value ?? '').trim().replace(/[ \t]+/g, ' ')

export const required = (value) => (clean(value) === '' ? 'errors.required' : null)

// Longueur entre min et max (après nettoyage)
export function checkLength(value, { min = 0, max = Infinity }) {
  const length = clean(value).length
  if (length < min) return 'errors.tooShort'
  if (length > max) return 'errors.tooLong'
  return null
}

// Texte obligatoire de la bonne longueur
export const requiredText = (value, limits) => required(value) || checkLength(value, limits)

// ---------- Contact ----------

const SUBJECTS = ['event', 'collab', 'press', 'other']
export const validateSubject = (value) => (SUBJECTS.includes(value) ? null : 'errors.subject')

// Lettres (accents compris), espaces, apostrophes et tirets ; commence par une lettre
const NAME_PATTERN = /^[\p{L}][\p{L}\s'’-]{1,79}$/u
export const validateName = (value) =>
  requiredText(value, LIMITS.fullName) || (NAME_PATTERN.test(clean(value)) ? null : 'errors.name')

// Téléphone : on retire espaces, points et tirets ; il reste un + facultatif et 8 à 15 chiffres
export const isPhone = (value) => /^\+?\d{8,15}$/.test(String(value ?? '').replace(/[\s.-]/g, ''))

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const isEmail = (value) => clean(value).length <= LIMITS.email.max && EMAIL_PATTERN.test(clean(value))

export const validateReach = (value) => required(value) || (isPhone(value) || isEmail(value) ? null : 'errors.reach')
export const validateMessage = (value) => requiredText(value, LIMITS.message)

// ---------- Connexion ----------

export const validateUsername = (value) => requiredText(value, LIMITS.username)
// Le mot de passe n'est jamais nettoyé : un espace peut en faire partie
export const validatePassword = (value) => (value ? null : 'errors.required')

// ---------- Événement ----------

// Date "AAAA-MM-JJ" qui existe vraiment (pas de 30 février).
// Pour un nouvel événement, pas avant aujourd'hui (Dakar est à l'heure UTC).
export function validateDate(value, isNew) {
  if (!value) return 'errors.required'
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return 'errors.date'
  if (isNew && value < new Date().toISOString().slice(0, 10)) return 'errors.datePast'
  return null
}

// Heure "HH:MM" de 00:00 à 23:59
export const validateTime = (value) =>
  !value ? 'errors.required' : /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? null : 'errors.time'

// Lien facultatif en https (billetterie)
export function validateHttpsUrl(value) {
  if (clean(value) === '') return null
  try {
    return new URL(clean(value)).protocol === 'https:' ? null : 'errors.url'
  } catch {
    return 'errors.url'
  }
}

// Prix facultatif : nombre entier de 0 à 10 000 000, "10 000" accepté
export function validatePrice(value) {
  const digits = String(value ?? '').replace(/\s/g, '')
  if (digits === '') return null
  return /^\d+$/.test(digits) && Number(digits) <= 10000000 ? null : 'errors.price'
}

// ---------- Médias et contenus ----------

export const validateVideoUrl = (value) => required(value) || (videoPlatform(value) ? null : 'errors.videoUrl')

// Contacts du site : facultatifs (un champ vide masque ce contact sur le site)
export const validateOptionalPhone = (value) => (clean(value) === '' || isPhone(value) ? null : 'errors.phone')
export const validateOptionalEmail = (value) => (clean(value) === '' || isEmail(value) ? null : 'errors.email')

// Réseaux sociaux : facultatifs ; https et domaine de la bonne plateforme
const SOCIAL_SITES = {
  instagram: ['instagram.com'],
  tiktok: ['tiktok.com'],
  facebook: ['facebook.com'],
  snapchat: ['snapchat.com'],
  youtube: ['youtube.com'],
}
export const validateSocialUrl = (platform, value) =>
  clean(value) === '' || isHttpsOn(clean(value), SOCIAL_SITES[platform] ?? []) ? null : 'errors.socialUrl'
