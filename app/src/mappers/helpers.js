// helpers.js — Petites aides communes aux mappers.
// Elles vérifient chaque valeur reçue de l'API et donnent une valeur par défaut.
import { API_URL, USE_MOCKS } from '../config/env.js'
import { safeUrl } from '../utils/security.js'

// Texte : une chaîne, sinon ''
export const text = (value) => (typeof value === 'string' ? value : '')
// Texte ou null si vide (ex. numéro WhatsApp pas encore connu)
export const textOrNull = (value) => (typeof value === 'string' && value.trim() !== '' ? value : null)
// Nombre ou null
export const numberOrNull = (value) => (typeof value === 'number' ? value : null)
// Liste : toujours un tableau
export const list = (value) => (Array.isArray(value) ? value : [])
// Texte traduit : toujours { fr, en }
export const translated = (value) => ({ fr: text(value?.fr), en: text(value?.en) })
// Liste paginée de DRF ({ results: [...] }) : on transforme chaque élément
export const results = (data, mapItem) => list(data?.results).map((item) => mapItem(item))

// Image : Django peut renvoyer un chemin "/media/photo.jpg" ; on ajoute alors l'adresse du serveur
export function imageUrl(value) {
  if (!USE_MOCKS && typeof value === 'string' && value.startsWith('/media/') && API_URL.startsWith('http')) {
    return safeUrl(new URL(value, API_URL).href)
  }
  return safeUrl(value)
}
