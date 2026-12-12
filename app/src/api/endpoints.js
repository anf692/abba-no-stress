// endpoints.js — Tous les chemins de l'API au même endroit (voir 06-contrat-api/API-CONTRAT.md).
// Ils sont ajoutés à API_URL : "/site/" devient "http://localhost:8000/api/v1/site/".

// Site public (sans connexion)
export const PUBLIC_ENDPOINTS = {
  site: '/site/',
  events: '/events/',
  services: '/services/',
  videos: '/videos/',
  gallery: '/gallery/',
  partners: '/partners/',
  contactRequests: '/contact-requests/',
}

// Connexion au back-office
export const AUTH_ENDPOINTS = {
  csrf: '/auth/csrf/',
  login: '/auth/login/',
  logout: '/auth/logout/',
  me: '/auth/me/',
}

// Back-office (connexion obligatoire)
export const ADMIN_ENDPOINTS = {
  dashboard: '/admin/dashboard/',
  contactRequests: '/admin/contact-requests/',
  contactRequest: (id) => `/admin/contact-requests/${id}/`,
  events: '/admin/events/',
  event: (id) => `/admin/events/${id}/`,
  eventPoster: (id) => `/admin/events/${id}/poster/`,
  videos: '/admin/videos/',
  video: (id) => `/admin/videos/${id}/`,
  gallery: '/admin/gallery/',
  partners: '/admin/partners/',
  site: '/admin/site/',
}
