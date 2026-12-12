// main.jsx — Démarre l'application React.
// Charge les polices (hébergées avec le site) et les styles globaux, puis affiche <App />
// entouré de ce dont toutes les pages ont besoin : le routeur, le thème et la langue.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Polices hébergées avec le site (aucun appel à Google Fonts)
import '@fontsource/bricolage-grotesque/600.css'
import '@fontsource/bricolage-grotesque/800.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'

// Ordre important : d'abord les variables, ensuite les styles qui les utilisent
import './styles/tokens.css'
import './styles/global.css'
import './styles/motion.css'

import App from './App.jsx'
import { LanguageProvider } from './contexts/LanguageContext.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
