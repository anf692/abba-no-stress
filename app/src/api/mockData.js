// mockData.js — Les données du faux serveur, copiées en mémoire depuis src/mocks/.
// Le back-office peut les modifier pendant la visite.
// Quand on recharge la page, tout revient à l'état des fichiers JSON.
import site from '../mocks/public/site.json'
import services from '../mocks/public/services.json'
import videos from '../mocks/public/videos.json'
import gallery from '../mocks/public/gallery.json'
import partners from '../mocks/public/partners.json'
import adminEvents from '../mocks/admin/events.json'
import adminVideos from '../mocks/admin/videos.json'
import requests from '../mocks/admin/contact-requests.json'
import user from '../mocks/admin/auth-me.json'

// Une vidéo du site + son état « visible / masquée » venant du back-office
function withVisibility(video) {
  const adminVideo = adminVideos.results.find((item) => item.id === video.id)
  return { ...video, is_visible: adminVideo ? adminVideo.is_visible : true }
}

export const db = {
  site: structuredClone(site),
  services: structuredClone(services.results),
  events: structuredClone(adminEvents.results),
  videos: videos.results.map(withVisibility),
  gallery: structuredClone(gallery.results),
  partners: structuredClone(partners.results),
  requests: structuredClone(requests.results),
  user: structuredClone(user),
  isLoggedIn: false,
  contactSends: 0,
  lastId: 1000,
}

// Donne un nouvel identifiant à un élément créé
export function newId() {
  db.lastId += 1
  return db.lastId
}

// Tri par champ "order", tri par date, date dans le futur
export const byOrder = (list) => [...list].sort((a, b) => a.order - b.order)
export const byDate = (a, b) => new Date(a.starts_at) - new Date(b.starts_at)
export const isFuture = (date) => new Date(date).getTime() > Date.now()

// Les fichiers envoyés ne sont pas gardés (pas de vrai serveur) : l'image reste vide
export const newEvent = (body) => ({ slug: '', poster: null, is_published: false, is_featured: false, ...body })
export const newVideo = (body) => ({ caption: { fr: '', en: '' }, thumbnail: null, format: 'landscape', is_visible: true, ...body })
export const newPhoto = () => ({ image: null, ratio: '1/1', alt: { fr: '', en: '' } })
export const newPartner = (formData) => ({ name: formData.get('name') || '', logo: null, url: null })
