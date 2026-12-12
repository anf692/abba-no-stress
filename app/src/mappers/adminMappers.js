// adminMappers.js — Transforment les réponses de l'API pour le back-office,
// et, dans l'autre sens, les données des formulaires pour l'API (fonctions "to…Payload").
import { safeUrl } from '../utils/security.js'
import { numberOrNull, text, textOrNull, translated } from './helpers.js'
import { mapEvent, mapVideo } from './publicMappers.js'

// Retire les champs non renseignés : pour une modification, on n'envoie que ce qui change
const withoutUndefined = (object) =>
  Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined))

// ---------- API → interface ----------

export function mapUser(data) {
  return {
    id: data?.id,
    username: text(data?.username),
    displayName: text(data?.display_name),
    role: text(data?.role),
  }
}

export function mapDashboard(data) {
  const next = data?.next_event
  return {
    unreadRequests: numberOrNull(data?.unread_requests),
    totalRequests: numberOrNull(data?.total_requests),
    publishedEvents: numberOrNull(data?.published_events),
    draftEvents: numberOrNull(data?.draft_events),
    nextEvent: next ? { id: next.id, title: text(next.title), startsAt: textOrNull(next.starts_at) } : null,
    siteVisits: numberOrNull(data?.site_visits),
  }
}

export function mapRequest(data) {
  return {
    id: data.id,
    subject: text(data.subject),
    fullName: text(data.full_name),
    reach: text(data.reach),
    summary: textOrNull(data.summary),
    preferredDate: textOrNull(data.preferred_date),
    message: text(data.message),
    status: data.status === 'done' ? 'done' : 'new',
    createdAt: textOrNull(data.created_at),
  }
}

// Un événement du back-office = celui du site + ses informations de gestion
export function mapAdminEvent(data) {
  return {
    ...mapEvent(data),
    isPublished: data.is_published === true,
    createdAt: textOrNull(data.created_at),
    updatedAt: textOrNull(data.updated_at),
  }
}

export function mapAdminVideo(data) {
  return { ...mapVideo(data), isVisible: data.is_visible !== false }
}

// ---------- Interface → API ----------

export function toEventPayload(event) {
  return withoutUndefined({
    title: event.title,
    subtitle: event.subtitle,
    starts_at: event.startsAt,
    doors_open_at: event.doorsOpenAt,
    venue: event.venue,
    city: event.city,
    dress_code: event.dressCode,
    ticket_url: event.ticketUrl,
    booking_phones: event.bookingPhones,
    prices: event.prices,
    is_published: event.isPublished,
    is_featured: event.isFeatured,
  })
}

export function toVideoPayload(video) {
  return withoutUndefined({
    title: video.title,
    url: video.url,
    platform: video.platform,
    order: video.order,
    is_visible: video.isVisible,
  })
}

// Contenus du site : textes, contacts, réseaux et sections visibles
export function toSitePayload(site) {
  return withoutUndefined({
    hero: site.hero && { role: translated(site.hero.role) },
    profile: site.profile && { title: translated(site.profile.title), text: translated(site.profile.text) },
    footer_line: site.footerLine && translated(site.footerLine),
    contact: site.contact,
    socials: site.socials?.map((social) => ({ ...social, url: safeUrl(social.url) })),
    sections: site.sections,
  })
}
