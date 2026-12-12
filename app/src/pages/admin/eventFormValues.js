// eventFormValues.js — Passe d'un événement aux valeurs du formulaire de l'Agenda, et retour.
// Les champs d'un formulaire sont toujours du texte ; l'événement, lui, a des nombres,
// une date complète et des textes traduits.
import { clean } from '../../utils/validators.js'

// Les 3 tarifs du formulaire, avec leur nom en français et en anglais
export const PRICE_LABELS = [
  { fr: 'Simple', en: 'Standard' },
  { fr: 'VIP', en: 'VIP' },
  { fr: 'Prestige', en: 'Prestige' },
]

// 10000 → "10 000" (espaces ordinaires, faciles à retaper)
const amountText = (amount) => (typeof amount === 'number' ? String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '')

// "10 000" → 10000 ; champ vide → null
const amountNumber = (text) => {
  const digits = text.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

// Événement → valeurs du formulaire. Sans événement : formulaire vide.
// Dakar est à l'heure UTC toute l'année : la date et l'heure se lisent directement.
// Les 3 prix deviennent price0, price1, price2 : chacun est un champ vérifié à part.
export function eventToForm(event) {
  return {
    title: event?.title ?? '',
    subtitleFr: event?.subtitle.fr ?? '',
    subtitleEn: event?.subtitle.en ?? '',
    date: event?.startsAt?.slice(0, 10) ?? '',
    time: event?.startsAt?.slice(11, 16) ?? '',
    place: event ? [event.venue, event.city].filter(Boolean).join(', ') : '',
    ticketUrl: event?.ticketUrl ?? '',
    price0: amountText(event?.prices[0]?.amount),
    price1: amountText(event?.prices[1]?.amount),
    price2: amountText(event?.prices[2]?.amount),
    isPublished: event?.isPublished ?? false,
    isFeatured: event?.isFeatured ?? false,
  }
}

// Valeurs du formulaire (déjà vérifiées) → champs envoyés à l'API (voir toEventPayload)
export function formToEvent(form, event) {
  // "Grand Théâtre, Dakar" → salle "Grand Théâtre", ville "Dakar" (coupé à la dernière virgule)
  const place = clean(form.place)
  const comma = place.lastIndexOf(',')

  return {
    title: clean(form.title),
    subtitle: { fr: clean(form.subtitleFr), en: clean(form.subtitleEn) },
    startsAt: `${form.date}T${form.time}:00Z`,
    venue: comma === -1 ? place : place.slice(0, comma).trim(),
    city: comma === -1 ? '' : place.slice(comma + 1).trim(),
    ticketUrl: clean(form.ticketUrl) || null,
    prices: PRICE_LABELS.map((label, index) => ({
      label: event?.prices[index]?.label ?? label,
      amount: amountNumber(form[`price${index}`]),
      currency: 'XOF',
    })),
    isPublished: form.isPublished,
    isFeatured: form.isFeatured,
  }
}
