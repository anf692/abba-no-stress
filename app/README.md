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

```
src/
├── main.jsx         Démarre React
├── App.jsx          Déclare les routes
├── config/          Lecture des variables d'environnement
├── api/             Clients HTTP (réel et mock) et liste des endpoints
├── mocks/           Données d'exemple au format de l'API
├── services/        Une fonction par action (récupérer, envoyer…)
├── mappers/         Transforment les réponses de l'API pour l'interface
├── hooks/           Logique réutilisable (chargement, compte à rebours…)
├── contexts/        Thème, langue, utilisateur connecté
├── i18n/            Textes de l'interface en FR et EN
├── utils/           Validation, sécurité, formatage, stockage local
├── styles/          tokens.css (variables de design), global.css
├── components/      Briques d'interface (ui/) et mise en page (layout/)
├── sections/        Une section de la page d'accueil par dossier
├── pages/           Pages du site et du back-office
└── routes/          Protection des routes du back-office
```

Le chemin d'une donnée : **composant → hook → service → client API → mock ou Django**. Un composant n'appelle jamais `fetch` directement.

## Avancement

- [x] Phase 1 — Installation
- [ ] Phase 2 — Couche de données
- [ ] Phase 3 — Fondations (contextes, composants, navigation)
- [ ] Phase 4 — Site public
- [ ] Phase 5 — Mouvement
- [ ] Phase 6 — Back-office
- [ ] Phase 7 — Validation et sécurité
- [ ] Phase 8 — Finition
