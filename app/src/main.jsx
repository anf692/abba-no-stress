/**
 * main.jsx — Démarre l'application React.
 * Charge les polices hébergées avec le site, les styles globaux, puis affiche <App />.
 * En phase 3, on y ajoutera les fournisseurs (thème, langue, authentification, routeur).
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Polices hébergées avec le site (aucun appel à Google Fonts)
import '@fontsource/bricolage-grotesque/600.css'
import '@fontsource/bricolage-grotesque/800.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'

// Ordre important : d'abord les variables, ensuite les styles qui les utilisent
import './styles/tokens.css'
import './styles/global.css'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
