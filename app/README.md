# Abba No Stress — site et back-office (React)

Portfolio d'Abba No Stress (Babacar Camara), animateur TV, humoriste et maître de cérémonie à Dakar.

- **Site public** d'une page, bilingue FR/EN, thème sombre ou clair.
- **Back-office** (`/admin`) où Abba gère ses demandes, son agenda, ses médias et ses textes.

Pour l'instant, tout fonctionne avec des **données d'exemple** (mocks). L'API Django REST Framework sera branchée plus tard, sans toucher aux composants.

## Prérequis

- Node.js 20 ou plus récent
- npm

## Installation

```bash
cd app
npm install
cp .env.example .env      # sous Windows PowerShell : Copy-Item .env.example .env
npm run dev
```

Le site s'ouvre sur http://localhost:5173.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm run build` | Version de production dans `dist/` |
| `npm run preview` | Sert la version de production en local |
| `npm run lint` | Vérifie le code (oxlint) |

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `VITE_USE_MOCKS` | `true` : données d'exemple de `src/mocks/` · `false` : appels à l'API |
| `VITE_API_URL` | Adresse de l'API Django, ex. `http://localhost:8000/api/v1` |

Tout ce qui commence par `VITE_` est **public** : ne jamais y mettre de secret.

## Technologies

Vite, React 18, React Router, CSS Modules. Polices Bricolage Grotesque et Inter hébergées avec le site (`@fontsource`). Aucune autre dépendance.

## Arborescence

Un dossier n'est créé que lorsqu'il sert. État actuel :

```
src/
├── main.jsx                 Démarre React (routeur, thème, langue)
├── App.jsx                  Liste des routes
├── config/env.js            Lit VITE_USE_MOCKS et VITE_API_URL
├── api/
│   ├── endpoints.js         Tous les chemins de l'API
│   ├── client.js            Choisit le faux serveur ou la vraie API (seul fichier qui lit VITE_USE_MOCKS) ;
│   │                        une réponse 401 déconnecte le back-office
│   ├── httpClient.js        Vraie API : JSON, cookies, CSRF, délai de 15 s, erreurs { status, message, fieldErrors }
│   ├── mockClient.js        Faux serveur : mêmes fonctions, attente de 300 à 600 ms
│   ├── mockData.js          Données d'exemple copiées en mémoire (modifiables pendant la visite)
│   └── mockRoutes.js        Réponses du faux serveur, route par route
├── mocks/                   Fichiers JSON d'exemple (public/, admin/, erreurs/)
├── mappers/
│   ├── helpers.js           Vérifie chaque valeur reçue (texte, liste, nombre, image)
│   ├── publicMappers.js     Réponses du site public → objets pour l'interface
│   └── adminMappers.js      Réponses du back-office → interface, et formulaires → API
├── services/
│   ├── publicService.js     getSite(), getUpcomingEvents(), sendContactRequest()…
│   ├── authService.js       login(), logout(), getCurrentUser()
│   └── adminService.js      getDashboard(), getRequests(), updateRequestStatus()…
├── hooks/
│   ├── useApi.js            { data, isLoading, error, reload } pour un chargement
│   ├── useCountdown.js      Jours, heures, minutes, secondes avant une date
│   ├── useReveal.js         Fait apparaître un bloc quand il entre à l'écran
│   ├── useForm.js           Valeurs et erreurs d'un formulaire (vérification à la sortie du champ et à l'envoi)
│   └── useCooldown.js       Compte à rebours qui bloque un bouton (30 s après un contact, 60 s après 5 échecs de connexion)
├── contexts/
│   ├── ThemeContext.jsx     Sombre / clair, posé sur <html data-theme>
│   ├── LanguageContext.jsx  FR / EN : t('cle') pour l'interface, pick({ fr, en }) pour l'API
│   └── AuthContext.jsx      Utilisateur connecté au back-office
├── i18n/                    fr.json, en.json : textes de l'interface
├── components/
│   ├── ui/                  Button, IconButton, Icon, SegmentedControl, Loader, ErrorState,
│   │                        SectionHeading, ImagePlaceholder, Field,
│   │                        Toggle (interrupteur), Toast (message en bas à droite), SubjectTag
│   └── layout/              Site : PublicLayout, Navbar, MobileMenu, Footer, navLinks.js
│                            Back-office : AdminLayout, AdminSidebar, AdminHeader
├── routes/ProtectedRoute.jsx  Renvoie vers /admin/login si personne n'est connecté
├── sections/                Une section de la page d'accueil par dossier :
│                            Hero, Marquee, Agenda, Profile, Services, Videos, Gallery, Partners, Contact
├── pages/                   HomePage (assemble les sections), NotFoundPage
│   └── admin/               Un écran du back-office par page :
│                            LoginPage, DashboardPage (+ LatestRequests, SiteSections),
│                            RequestsPage (+ RequestDetail), AgendaPage (+ EventForm, PosterPicker,
│                            eventFormValues.js), MediaPage (+ VideosTab, PhotosTab, PartnersTab),
│                            ContentPage (+ ContentForm, SocialLinks), AdminPage.module.css (styles partagés)
├── utils/
│   ├── security.js          safeUrl(), whatsappUrl(), youtubeEmbedUrl(), mailtoUrl(), videoPlatform(),
│   │                        checkFile() (type et taille des images, jamais de SVG)
│   ├── validators.js        Règles des formulaires : une fonction par règle, LIMITS pour les longueurs
│   ├── format.js            Dates et heures (Dakar), prix en F CFA, numéros de téléphone
│   └── storage.js           Mémorise le thème et la langue
└── styles/                  tokens.css (variables de design), global.css,
                             motion.css (apparition, entrée de page, formes qui flottent)
```

### Animations

- **Apparition au défilement** : `const reveal = useReveal()` puis `<div ref={reveal} className="reveal">`.
- **Effets liés au défilement** (hero, parallaxe de la galerie, grand nom du footer) : CSS `animation-timeline`, dans un `@supports`. Les navigateurs qui ne le connaissent pas affichent simplement la page immobile.
- **« Réduire les animations »** activé dans le système : tout s'arrête et tout s'affiche directement.

Le chemin d'une donnée : **composant → hook → service → client → faux serveur ou Django**. Un composant n'appelle jamais `fetch` directement.

### Tester le back-office en mode mock

Identifiant de démonstration : `abba`, avec n'importe quel mot de passe non vide. La connexion est oubliée au rechargement de la page : dans le back-office, on navigue donc avec les liens de l'application (`Link`), jamais avec un lien classique qui rechargerait la page.

Écrans : **Accueil** (chiffres clés, dernières demandes, actions rapides, sections du site à afficher ou masquer), **Demandes** (filtres, détail, réponse WhatsApp ou e-mail, marquer comme traitée), **Agenda** (créer, modifier, supprimer un événement, changer l'affiche), **Médias** (vidéos par lien, photos, logos partenaires), **Contenus du site** (textes FR/EN, contacts, réseaux sociaux).

En mode mock, les changements durent jusqu'au rechargement, et les images envoyées ne sont pas gardées (l'affiche d'un événement s'affiche quand même en aperçu).

## Validation et sécurité

Règles complètes : `07-regles/VALIDATION.md` et `07-regles/SECURITE-FRONTEND.md`. La validation du frontend **guide** l'utilisateur ; Django revérifie tout.

- Chaque règle est une fonction de `utils/validators.js` qui renvoie `null` (valide) ou une clé de message (`'errors.required'`…).
- `useForm` vérifie un champ quand on le quitte, puis à chaque frappe tant qu'il est en erreur, et tous les champs à l'envoi ; le focus va sur le premier champ en erreur. L'erreur s'affiche sous le champ (`aria-describedby`, `aria-invalid`).
- Les erreurs 400 de Django (`{ "full_name": ["…"] }`) s'affichent sous le bon champ.
- Formulaire de contact : champ piège caché, bouton bloqué pendant l'envoi puis 30 s.
- Connexion : message vague (« Identifiant ou mot de passe incorrect »), bouton bloqué 60 s après 5 échecs.
- Fichiers : JPG, PNG ou WebP seulement (extension **et** type vérifiés) ; affiche 5 Mo, photo 8 Mo (20 par envoi), logo 2 Mo.

Liste de contrôle avant une livraison :

```bash
grep -rn "dangerouslySetInnerHTML\|innerHTML\|eval(" src/   # ne doit rien renvoyer
npm audit                                                     # aucune faille haute ou critique
```

- [x] Chaque `href`/`src` venant de l'API passe par `safeUrl` (dans les mappers)
- [x] Aucun jeton ni donnée personnelle dans le stockage du navigateur (seulement thème et langue)
- [x] En-tête `X-CSRFToken` sur POST, PATCH et DELETE (`httpClient.js`)
- [x] Tous les formulaires valident, limitent la longueur et bloquent le double envoi
- [ ] `VITE_USE_MOCKS=false` dans le `.env` de production

## Avancement

- [x] Phase 1 — Installation
- [x] Phase 2 — Couche de données
- [x] Phase 3 — Fondations (contextes, composants, navigation)
- [x] Phase 4 — Site public
- [x] Phase 5 — Mouvement
- [x] Phase 6 — Back-office
- [x] Phase 7 — Validation et sécurité
- [ ] Phase 8 — Finition
