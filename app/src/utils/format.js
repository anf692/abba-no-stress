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

// ---------- Back-office ----------

// Jour au format "2026-12-19" à Dakar (sert à comparer deux dates sans l'heure)
const dayKey = (date) => date.toLocaleDateString('en-CA', { timeZone: TIME_ZONE })

// Date courte : "19 déc." ; avec le jour de la semaine : "mar. 8 déc."
export function formatShortDate(isoDate, lang, withWeekday = false) {
  if (!isoDate) return '—'
  const options = { day: 'numeric', month: 'short', timeZone: TIME_ZONE }
  if (withWeekday) options.weekday = 'short'
  const text = new Intl.DateTimeFormat(LOCALES[lang], options).format(new Date(isoDate))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Date d'une demande : "Aujourd'hui 10:42", "Hier 18:05", sinon "Mar. 8 déc."
// labels = { today, yesterday } dans la langue choisie
export function formatRequestDate(isoDate, lang, labels) {
  if (!isoDate) return '—'
  const date = new Date(isoDate)
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const time = new Intl.DateTimeFormat(LOCALES[lang], { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE }).format(date)
  if (dayKey(date) === dayKey(new Date())) return `${labels.today} ${time}`
  if (dayKey(date) === dayKey(yesterday)) return `${labels.yesterday} ${time}`
  return formatShortDate(isoDate, lang, true)
}

// Nombre de jours avant une date (0 le jour même, jamais négatif) ; null si pas de date
export function daysUntil(isoDate) {
  if (!isoDate) return null
  const days = Math.ceil((new Date(isoDate).getTime() - Date.now()) / (24 * 60 * 60 * 1000))
  return Math.max(days, 0)
}

// Date sans le jour de la semaine : "14 février 2027"
export function formatDate(isoDate, lang) {
  if (!isoDate) return '—'
  return new Intl.DateTimeFormat(LOCALES[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: TIME_ZONE }).format(
    new Date(isoDate),
  )
}
