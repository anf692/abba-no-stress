// publicService.js — Les actions du site public : une fonction par action.
// Chaque fonction appelle le client (mock ou Django) puis un mapper.
// "signal" permet d'annuler la requête si le composant disparaît (useApi s'en occupe).
import { client } from '../api/client.js'
import { PUBLIC_ENDPOINTS } from '../api/endpoints.js'
import { results } from '../mappers/helpers.js'
import {
  mapEvent,
  mapPartner,
  mapPhoto,
  mapService,
  mapSite,
  mapVideo,
  toContactPayload,
} from '../mappers/publicMappers.js'

// Textes, profil, contacts, réseaux, sections visibles
export async function getSite(signal) {
  const data = await client.get(PUBLIC_ENDPOINTS.site, { signal })
  return mapSite(data)
}

// Événements à venir, le plus proche en premier
export async function getUpcomingEvents(signal) {
  const data = await client.get(PUBLIC_ENDPOINTS.events, { params: { upcoming: true }, signal })
  return results(data, mapEvent)
}

// Les 4 métiers de « Ce qu'il fait »
export async function getServices(signal) {
  const data = await client.get(PUBLIC_ENDPOINTS.services, { signal })
  return results(data, mapService)
}

export async function getVideos(signal) {
  const data = await client.get(PUBLIC_ENDPOINTS.videos, { signal })
  return results(data, mapVideo)
}

export async function getGallery(signal) {
  const data = await client.get(PUBLIC_ENDPOINTS.gallery, { signal })
  return results(data, mapPhoto)
}

export async function getPartners(signal) {
  const data = await client.get(PUBLIC_ENDPOINTS.partners, { signal })
  return results(data, mapPartner)
}

// Envoi du formulaire de contact. form = { subject, fullName, reach, message, website }
export async function sendContactRequest(form) {
  return client.post(PUBLIC_ENDPOINTS.contactRequests, toContactPayload(form))
}
