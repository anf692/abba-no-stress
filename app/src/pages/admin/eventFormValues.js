// eventFormValues.js — Passe d'un événement aux valeurs du formulaire de l'Agenda, et retour.
// Les champs d'un formulaire sont toujours du texte ; l'événement, lui, a des nombres,
// une date complète et des textes traduits.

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
export function eventToForm(event) {
  return {
    title: event?.title ?? '',
    subtitle: event?.subtitle.fr ?? '',
    date: event?.startsAt?.slice(0, 10) ?? '',
    time: event?.startsAt?.slice(11, 16) ?? '',
    place: event ? [event.venue, event.city].filter(Boolean).join(', ') : '',
    ticketUrl: event?.ticketUrl ?? '',
    prices: PRICE_LABELS.map((label, index) => amountText(event?.prices[index]?.amount)),
    isPublished: event?.isPublished ?? false,
    isFeatured: event?.isFeatured ?? false,
  }
}

// Valeurs du formulaire → champs envoyés à l'API (voir toEventPayload)
export function formToEvent(form, event) {
  // "Grand Théâtre, Dakar" → salle "Grand Théâtre", ville "Dakar" (coupé à la dernière virgule)
  const place = form.place.trim()
  const comma = place.lastIndexOf(',')

  return {
    title: form.title.trim(),
    // Le formulaire modifie le sous-titre français ; l'anglais est gardé tel quel
    subtitle: { en: event?.subtitle.en ?? '', fr: form.subtitle.trim() },
    startsAt: form.date ? `${form.date}T${form.time || '00:00'}:00Z` : null,
    venue: comma === -1 ? place : place.slice(0, comma).trim(),
    city: comma === -1 ? '' : place.slice(comma + 1).trim(),
    ticketUrl: form.ticketUrl.trim() || null,
    prices: PRICE_LABELS.map((label, index) => ({
      label: event?.prices[index]?.label ?? label,
      amount: amountNumber(form.prices[index]),
      currency: 'XOF',
    })),
    isPublished: form.isPublished,
    isFeatured: form.isFeatured,
  }
}
