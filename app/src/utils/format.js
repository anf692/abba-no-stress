// format.js — Mise en forme des dates, heures, prix et numéros de téléphone.
// Les dates de l'API sont en UTC ; on les affiche toujours à l'heure de Dakar.

const TIME_ZONE = 'Africa/Dakar'
// Langue du site → réglages régionaux pour Intl
const LOCALES = { fr: 'fr-FR', en: 'en-US' }

// "samedi 19 décembre 2026" → "Samedi 19 décembre 2026" (en anglais : "Saturday, December 19, 2026")
export function formatLongDate(isoDate, lang) {
  if (!isoDate) return null
  const text = new Intl.DateTimeFormat(LOCALES[lang], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(new Date(isoDate))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Heure seule : "18 h" en français, "6 pm" en anglais ; les minutes ne s'affichent que si besoin
export function formatTime(isoDate, lang) {
  if (!isoDate) return null
  const date = new Date(isoDate)
  const options = { hour: 'numeric', timeZone: TIME_ZONE }
  if (date.getUTCMinutes() !== 0) options.minute = '2-digit'
  return new Intl.DateTimeFormat(LOCALES[lang], options).format(date).toLowerCase()
}

// 10000 → "10 000 F CFA" ; null → "—"
export function formatPrice(amount, lang) {
  if (typeof amount !== 'number') return '—'
  return `${new Intl.NumberFormat(LOCALES[lang]).format(amount)} F CFA`
}

// "+221771683838" → "77 168 38 38" (numéro sénégalais) ; sinon le numéro tel quel
export function formatPhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '')
  const local = digits.startsWith('221') ? digits.slice(3) : digits
  if (local.length !== 9) return phone
  return `${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7)}`
}

// Lien d'appel : "tel:" suivi du numéro, seulement le + et les chiffres
export function phoneUrl(phone) {
  const cleaned = String(phone ?? '').replace(/[^\d+]/g, '')
  return cleaned.length >= 8 ? `tel:${cleaned}` : null
}
