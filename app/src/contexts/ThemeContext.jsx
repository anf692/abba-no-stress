// ThemeContext.jsx — Thème sombre ou clair, partagé par toute l'application.
// Le thème est posé sur <html data-theme="…"> : tokens.css change alors toutes les couleurs.
// Il est mémorisé dans le navigateur (storage.js).
import { createContext, useContext, useEffect, useState } from 'react'
import { readPreference, savePreference } from '../utils/storage.js'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => readPreference('theme', ['dark', 'light'], 'dark'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    savePreference('theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

// À utiliser dans un composant : const { theme, toggleTheme } = useTheme()
export function useTheme() {
  return useContext(ThemeContext)
}
