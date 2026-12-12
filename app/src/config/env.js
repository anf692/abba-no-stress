// env.js — Lit les réglages du fichier .env.
// Rappel : tout ce qui commence par VITE_ est visible par les visiteurs, donc jamais de secret.

// true = données d'exemple (src/mocks), false = vraie API Django.
// Il faut écrire exactement "true" : en cas d'oubli, on n'utilise jamais les mocks en production.
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'

// Adresse de l'API, sans "/" à la fin. Exemple : http://localhost:8000/api/v1
export const API_URL = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '')
