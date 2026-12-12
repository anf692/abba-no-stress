// LanguageContext.jsx — Langue du site (fr ou en), partagée par toute l'application.
// Deux fonctions pour les textes :
// - t('nav.agenda')       → texte de l'INTERFACE, lu dans i18n/fr.json ou en.json
// - pick({ fr, en })      → CONTENU venant de l'API, déjà traduit
// La langue est posée sur <html lang="…"> et mémorisée dans le navigateur.
import { createContext, useContext, useEffect, useState } from 'react'
import fr from '../i18n/fr.json'
import en from '../i18n/en.json'
import { readPreference, savePreference } from '../utils/storage.js'

const TEXTS = { fr, en }
const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => readPreference('lang', ['fr', 'en'], 'fr'))

  useEffect(() => {
    document.documentElement.lang = lang
    savePreference('lang', lang)
  }, [lang])

  // t('agenda.doors', { time: '18 h' }) → "Portes et tapis rouge à 18 h"
  function t(key, values = {}) {
    let text = key.split('.').reduce((group, part) => group?.[part], TEXTS[lang])
    if (typeof text !== 'string') return key
    for (const [name, value] of Object.entries(values)) {
      text = text.replace(`{${name}}`, value)
    }
    return text
  }

  // pick({ fr: 'Bonjour', en: 'Hello' }) → le texte dans la langue choisie (le français s'il manque)
  function pick(translated) {
    return translated?.[lang] || translated?.fr || ''
  }
  
  return (
    <LanguageContext.Provider value={{ lang, setLang, t, pick }}>{children}</LanguageContext.Provider>
  )
}

// À utiliser dans un composant : const { t, pick, lang, setLang } = useLanguage()
export function useLanguage() {
  return useContext(LanguageContext)
}
