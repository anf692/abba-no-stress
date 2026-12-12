// storage.js — Mémorise des préférences sans risque (thème, langue) dans le navigateur.
// Jamais de jeton ni de donnée personnelle ici.
// try/catch : le stockage peut être bloqué (navigation privée, réglages du navigateur).

export function readPreference(key, allowedValues, defaultValue) {
  try {
    const value = localStorage.getItem(`abba-${key}`)
    return allowedValues.includes(value) ? value : defaultValue
  } catch {
    return defaultValue
  }
}

export function savePreference(key, value) {
  try {
    localStorage.setItem(`abba-${key}`, value)
  } catch {
    // Stockage indisponible : la préférence ne sera simplement pas mémorisée
  }
}
