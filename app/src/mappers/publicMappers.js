// publicMappers.js — Transforment les réponses de l'API pour l'interface du site public.
// L'API écrit les noms en snake_case (artist_name), l'interface en camelCase (artistName).
// On ne fait jamais confiance à l'API : chaque valeur est vérifiée et a une valeur par défaut.
// Une valeur inconnue reste null : l'interface affichera « — » ou masquera l'élément.
import { safeUrl } from '../utils/security.js'
import { imageUrl, list, numberOrNull, text, textOrNull, translated } from './helpers.js'

// ---------- Site ----------

export function mapSite(data) {
  return {
    artistName: text(data?.artist_name),
    legalName: text(data?.legal_name),
    city: translated(data?.city),
    logo: imageUrl(data?.logo),
    hero: {
      role: translated(data?.hero?.role),
      portrait: imageUrl(data?.hero?.portrait),
      badge: text(data?.hero?.badge),
    },
    marquee: list(data?.marquee).map((item) => translated(item)),
    profile: {
      title: translated(data?.profile?.title),
      text: translated(data?.profile?.text),
      timeline: list(data?.profile?.timeline).map((item) => ({
        name: text(item.name),
        role: translated(item.role),
      })),
      stats: list(data?.profile?.stats).map((stat) => ({
        key: text(stat.key),
        label: translated(stat.label),
        value: numberOrNull(stat.value),
        suffix: text(stat.suffix),
      })),
    },
    footerLine: translated(data?.footer_line),
    contact: {
      whatsapp: textOrNull(data?.contact?.whatsapp),
      email: textOrNull(data?.contact?.email),
    },
    socials: list(data?.socials).map((social) => ({
      platform: text(social.platform),
      label: text(social.label),
      url: safeUrl(social.url),
    })),
    // Une section est visible sauf si l'API dit explicitement false
    sections: {
      agenda: data?.sections?.agenda !== false,
      videos: data?.sections?.videos !== false,
      gallery: data?.sections?.gallery !== false,
      partners: data?.sections?.partners !== false,
    },
  }
}

// ---------- Agenda ----------

export function mapEvent(data) {
  return {
    id: data.id,
    slug: text(data.slug),
    title: text(data.title),
    subtitle: translated(data.subtitle),
    startsAt: textOrNull(data.starts_at),
    doorsOpenAt: textOrNull(data.doors_open_at),
    venue: text(data.venue),
    city: text(data.city),
    dressCode: translated(data.dress_code),
    ticketUrl: safeUrl(data.ticket_url),
    bookingPhones: list(data.booking_phones).filter((phone) => typeof phone === 'string'),
    prices: list(data.prices).map((price) => ({
      label: translated(price.label),
      amount: numberOrNull(price.amount),
      currency: text(price.currency) || 'XOF',
    })),
    poster: imageUrl(data.poster),
    isFeatured: data.is_featured === true,
  }
}

// ---------- Ce qu'il fait ----------

export function mapService(data) {
  return {
    id: data.id,
    order: numberOrNull(data.order),
    title: translated(data.title),
    description: translated(data.description),
    proofs: list(data.proofs).map((proof) => translated(proof)),
    caption: translated(data.caption),
    cta: {
      label: translated(data.cta?.label),
      target: data.cta?.target === 'agenda' ? 'agenda' : 'contact',
      subject: textOrNull(data.cta?.subject),
    },
  }
}

// ---------- Médias ----------

export function mapVideo(data) {
  return {
    id: data.id,
    order: numberOrNull(data.order),
    title: text(data.title),
    caption: translated(data.caption),
    platform: text(data.platform),
    url: safeUrl(data.url),
    thumbnail: imageUrl(data.thumbnail),
    format: data.format === 'portrait' ? 'portrait' : 'landscape',
  }
}

export function mapPhoto(data) {
  return {
    id: data.id,
    order: numberOrNull(data.order),
    image: imageUrl(data.image),
    ratio: text(data.ratio) || '1/1',
    alt: translated(data.alt),
  }
}

export function mapPartner(data) {
  return {
    id: data.id,
    order: numberOrNull(data.order),
    name: text(data.name),
    logo: imageUrl(data.logo),
    url: safeUrl(data.url),
  }
}

// ---------- Formulaire de contact (interface → API) ----------

export function toContactPayload(form) {
  return {
    subject: form.subject,
    full_name: form.fullName.trim(),
    reach: form.reach.trim(),
    message: form.message.trim(),
    website: form.website,
  }
}
