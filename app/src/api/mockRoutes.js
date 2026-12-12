// mockRoutes.js — Les réponses du faux serveur, route par route.
// Chaque ligne du tableau "routes" : [méthode, chemin, fonction qui renvoie { status, data }].
// Pour tester l'affichage des erreurs : le formulaire de contact répond 400 si un champ
// est vide, et 429 à partir du 6e envoi. Le back-office répond 401 si on n'est pas connecté.
import notAuthenticated from '../mocks/erreurs/401-non-authentifie.json'
import notFound from '../mocks/erreurs/404-introuvable.json'
import tooManyRequests from '../mocks/erreurs/429-trop-de-requetes.json'
import contactCreated from '../mocks/public/contact-request-201.json'
import { byDate, byOrder, db, isFuture, newEvent, newId, newPartner, newPhoto, newVideo } from './mockData.js'

// Petites aides : préparer une réponse, une liste paginée comme DRF
const reply = (status, data = null) => ({ status, data })
const page = (list) => ({ count: list.length, next: null, previous: null, results: list })

// Une route du back-office répond 401 si personne n'est connecté
const adminOnly = (answer) => (request) => (db.isLoggedIn ? answer(request) : reply(401, notAuthenticated))

// ---------- Site public ----------
function listPublicEvents({ params }) {
  const events = db.events
    .filter((event) => event.is_published)
    .filter((event) => params.upcoming !== true || isFuture(event.starts_at))
  return reply(200, page(events.sort(byDate)))
}

function sendContactRequest({ body }) {
  db.contactSends += 1
  if (db.contactSends > 5) return reply(429, tooManyRequests)

  const errors = {}
  if (!body.full_name?.trim()) errors.full_name = ['Ce champ est obligatoire.']
  if (!body.reach?.trim()) errors.reach = ['Saisissez un numéro de téléphone ou un e-mail valide.']
  if ((body.message?.trim() ?? '').length < 10) errors.message = ['10 caractères minimum.']
  if (Object.keys(errors).length > 0) return reply(400, errors)

  // La demande apparaît ensuite dans le back-office
  const id = newId()
  db.requests.unshift({
    id,
    subject: body.subject,
    full_name: body.full_name.trim(),
    reach: body.reach.trim(),
    summary: null,
    preferred_date: null,
    message: body.message.trim(),
    status: 'new',
    created_at: new Date().toISOString(),
  })
  return reply(201, { ...contactCreated, id })
}

// ---------- Connexion ----------
// Identifiant de démonstration lu dans auth-me.json ("abba").
// Aucun mot de passe dans le code : n'importe quel mot de passe non vide est accepté.
function login({ body }) {
  if (body.username !== db.user.username || !body.password) {
    return reply(400, { non_field_errors: ['Identifiant ou mot de passe incorrect.'] })
  }
  db.isLoggedIn = true
  return reply(204)
}

// ---------- Back-office ----------
function getDashboard() {
  const nextEvent = db.events.filter((e) => e.is_published && isFuture(e.starts_at)).sort(byDate)[0]
  return reply(200, {
    unread_requests: db.requests.filter((item) => item.status === 'new').length,
    total_requests: db.requests.length,
    published_events: db.events.filter((event) => event.is_published).length,
    draft_events: db.events.filter((event) => !event.is_published).length,
    next_event: nextEvent ? { id: nextEvent.id, title: nextEvent.title, starts_at: nextEvent.starts_at } : null,
    site_visits: null,
  })
}

function listRequests({ params }) {
  const list = db.requests
    .filter((item) => !params.subject || item.subject === params.subject)
    .filter((item) => !params.status || item.status === params.status)
  return reply(200, page(list))
}

// Crée un élément dans une liste (événement, vidéo, photo, partenaire)
function addTo(listName, item) {
  const created = { id: newId(), order: db[listName].length + 1, ...item }
  db[listName].push(created)
  return reply(201, created)
}

// Modifie un élément d'une liste à partir de son identifiant
const updateIn = (listName) => adminOnly(({ id, body }) => {
  const item = db[listName].find((element) => element.id === id)
  if (!item) return reply(404, notFound)
  Object.assign(item, body)
  return reply(200, item)
})

// Supprime un élément d'une liste à partir de son identifiant
const deleteIn = (listName) => adminOnly(({ id }) => {
  if (!db[listName].some((element) => element.id === id)) return reply(404, notFound)
  db[listName] = db[listName].filter((element) => element.id !== id)
  return reply(204)
})

// Contenus du site : chaque partie envoyée (hero, contact…) est fusionnée avec l'ancienne
function updateSite({ body }) {
  for (const [key, value] of Object.entries(body)) {
    const isObject = value && typeof value === 'object' && !Array.isArray(value)
    db.site[key] = isObject ? { ...db.site[key], ...value } : value
  }
  return reply(200, db.site)
}

export const routes = [
  // Site public
  ['GET', /^\/site\/$/, () => reply(200, db.site)],
  ['GET', /^\/events\/$/, listPublicEvents],
  ['GET', /^\/services\/$/, () => reply(200, page(byOrder(db.services)))],
  ['GET', /^\/videos\/$/, () => reply(200, page(byOrder(db.videos.filter((video) => video.is_visible))))],
  ['GET', /^\/gallery\/$/, () => reply(200, page(byOrder(db.gallery)))],
  ['GET', /^\/partners\/$/, () => reply(200, page(byOrder(db.partners)))],
  ['POST', /^\/contact-requests\/$/, sendContactRequest],

  // Connexion
  ['GET', /^\/auth\/csrf\/$/, () => reply(204)],
  ['POST', /^\/auth\/login\/$/, login],
  ['POST', /^\/auth\/logout\/$/, () => { db.isLoggedIn = false; return reply(204) }],
  ['GET', /^\/auth\/me\/$/, adminOnly(() => reply(200, db.user))],

  // Back-office
  ['GET', /^\/admin\/dashboard\/$/, adminOnly(getDashboard)],
  ['GET', /^\/admin\/contact-requests\/$/, adminOnly(listRequests)],
  ['PATCH', /^\/admin\/contact-requests\/(\d+)\/$/, updateIn('requests')],
  ['GET', /^\/admin\/events\/$/, adminOnly(() => reply(200, page(db.events)))],
  ['POST', /^\/admin\/events\/$/, adminOnly(({ body }) => addTo('events', newEvent(body)))],
  ['PATCH', /^\/admin\/events\/(\d+)\/$/, updateIn('events')],
  ['DELETE', /^\/admin\/events\/(\d+)\/$/, deleteIn('events')],
  ['POST', /^\/admin\/events\/(\d+)\/poster\/$/, adminOnly(({ id }) => reply(200, db.events.find((e) => e.id === id)))],
  ['GET', /^\/admin\/videos\/$/, adminOnly(() => reply(200, page(byOrder(db.videos))))],
  ['POST', /^\/admin\/videos\/$/, adminOnly(({ body }) => addTo('videos', newVideo(body)))],
  ['PATCH', /^\/admin\/videos\/(\d+)\/$/, updateIn('videos')],
  ['DELETE', /^\/admin\/videos\/(\d+)\/$/, deleteIn('videos')],
  ['GET', /^\/admin\/gallery\/$/, adminOnly(() => reply(200, page(byOrder(db.gallery))))],
  ['POST', /^\/admin\/gallery\/$/, adminOnly(() => addTo('gallery', newPhoto()))],
  ['GET', /^\/admin\/partners\/$/, adminOnly(() => reply(200, page(byOrder(db.partners))))],
  ['POST', /^\/admin\/partners\/$/, adminOnly(({ body }) => addTo('partners', newPartner(body)))],
  ['PATCH', /^\/admin\/site\/$/, adminOnly(updateSite)],
]
