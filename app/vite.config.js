/**
 * vite.config.js — Configuration de Vite (serveur de développement et build).
 * Le plugin React active le JSX et le rechargement à chaud.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
