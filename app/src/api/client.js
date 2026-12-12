// client.js — Choisit le client : faux serveur (mocks) ou vraie API Django.
// C'est le SEUL endroit qui regarde VITE_USE_MOCKS. Les services importent toujours "client".
//
// Il prévient aussi l'application quand la session du back-office a expiré :
// si une réponse est 401, on envoie l'événement "session-expired" (écouté par AuthContext).
import { USE_MOCKS } from '../config/env.js'
import { httpClient } from './httpClient.js'
import { mockClient } from './mockClient.js'

const baseClient = USE_MOCKS ? mockClient : httpClient

// true quand le site tourne sur les données d'exemple (badge « Données d'exemple » du back-office)
export const isUsingMocks = USE_MOCKS

// Appelle une fonction du client et surveille les réponses 401
function watchSession(method) {
  return async (...args) => {
    try {
      return await baseClient[method](...args)
    } catch (error) {
      if (error.status === 401) window.dispatchEvent(new Event('session-expired'))
      throw error
    }
  }
}

export const client = {
  get: watchSession('get'),
  post: watchSession('post'),
  patch: watchSession('patch'),
  del: watchSession('del'),
  upload: watchSession('upload'),
}
