// navLinks.js — Liste des liens de navigation et des langues,
// partagée par Navbar, MobileMenu et Footer.

export const LANGUAGES = [
  { value: 'fr', label: 'FR' },
  { value: 'en', label: 'EN' },
]

// Liens vers les sections de l'accueil. "section" : lien masqué si Abba a caché cette section.
// "menuOnly" : lien présent seulement dans le menu mobile.
const LINKS = [
  { id: 'agenda', textKey: 'nav.agenda', section: 'agenda' },
  { id: 'profil', textKey: 'nav.profile' },
  { id: 'services', textKey: 'nav.services', menuOnly: true },
  { id: 'videos', textKey: 'nav.videos', section: 'videos' },
  { id: 'galerie', textKey: 'nav.gallery', section: 'gallery' },
  { id: 'contact', textKey: 'nav.contact', menuOnly: true },
]

// Liens à afficher selon les sections visibles ; includeMenuOnly = true pour le menu mobile
export function visibleLinks(sections, includeMenuOnly = false) {
  return LINKS.filter((link) => !link.section || sections?.[link.section] !== false)
    .filter((link) => includeMenuOnly || !link.menuOnly)
    .map((link) => ({ ...link, href: `/#${link.id}` }))
}
