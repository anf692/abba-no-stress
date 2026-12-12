// adminService.js — Les actions du back-office : une fonction par action.
// Chaque fonction appelle le client (mock ou Django) puis un mapper.
import { client } from '../api/client.js'
import { ADMIN_ENDPOINTS } from '../api/endpoints.js'
import { results } from '../mappers/helpers.js'
import { mapPartner, mapPhoto, mapSite } from '../mappers/publicMappers.js'
import {
  mapAdminEvent,
  mapAdminVideo,
  mapDashboard,
  mapRequest,
  toEventPayload,
  toSitePayload,
  toVideoPayload,
} from '../mappers/adminMappers.js'

// ---------- Accueil ----------

export async function getDashboard(signal) {
  return mapDashboard(await client.get(ADMIN_ENDPOINTS.dashboard, { signal }))
}

// ---------- Demandes ----------

// filters = { subject, status } ; une valeur vide veut dire « tous »
export async function getRequests(filters, signal) {
  const data = await client.get(ADMIN_ENDPOINTS.contactRequests, { params: filters, signal })
  return results(data, mapRequest)
}

// status = "new" (à traiter) ou "done" (traitée)
export async function updateRequestStatus(id, status) {
  return mapRequest(await client.patch(ADMIN_ENDPOINTS.contactRequest(id), { status }))
}

// ---------- Agenda ----------

export async function getAdminEvents(signal) {
  return results(await client.get(ADMIN_ENDPOINTS.events, { signal }), mapAdminEvent)
}

export async function createEvent(event) {
  return mapAdminEvent(await client.post(ADMIN_ENDPOINTS.events, toEventPayload(event)))
}

// changes ne contient que les champs modifiés, ex. { isPublished: true }
export async function updateEvent(id, changes) {
  return mapAdminEvent(await client.patch(ADMIN_ENDPOINTS.event(id), toEventPayload(changes)))
}

export async function deleteEvent(id) {
  await client.del(ADMIN_ENDPOINTS.event(id))
}

export async function uploadEventPoster(id, file) {
  const formData = new FormData()
  formData.append('poster', file)
  return mapAdminEvent(await client.upload(ADMIN_ENDPOINTS.eventPoster(id), formData))
}

// ---------- Médias ----------

export async function getAdminVideos(signal) {
  return results(await client.get(ADMIN_ENDPOINTS.videos, { signal }), mapAdminVideo)
}

// video = { title, url, platform }
export async function addVideo(video) {
  return mapAdminVideo(await client.post(ADMIN_ENDPOINTS.videos, toVideoPayload(video)))
}

// changes ne contient que les champs modifiés, ex. { isVisible: false }
export async function updateVideo(id, changes) {
  return mapAdminVideo(await client.patch(ADMIN_ENDPOINTS.video(id), toVideoPayload(changes)))
}

export async function deleteVideo(id) {
  await client.del(ADMIN_ENDPOINTS.video(id))
}

export async function getAdminGallery(signal) {
  return results(await client.get(ADMIN_ENDPOINTS.gallery, { signal }), mapPhoto)
}

// Envoie une photo (une requête par fichier)
export async function uploadPhoto(file) {
  const formData = new FormData()
  formData.append('image', file)
  return mapPhoto(await client.upload(ADMIN_ENDPOINTS.gallery, formData))
}

export async function getAdminPartners(signal) {
  return results(await client.get(ADMIN_ENDPOINTS.partners, { signal }), mapPartner)
}

export async function uploadPartner(name, file) {
  const formData = new FormData()
  formData.append('name', name.trim())
  formData.append('logo', file)
  return mapPartner(await client.upload(ADMIN_ENDPOINTS.partners, formData))
}

// ---------- Contenus du site ----------

export async function updateSite(site) {
  return mapSite(await client.patch(ADMIN_ENDPOINTS.site, toSitePayload(site)))
}
