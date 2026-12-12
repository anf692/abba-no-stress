// App.jsx — Page de contrôle TEMPORAIRE (phases 1 et 2).
// Elle vérifie que la couche de données répond (mock ou API).
// En phase 3, ce fichier ne fera plus que déclarer les routes, et les textes passeront par t('cle').
import { useState } from 'react'
import { useApi } from './hooks/useApi.js'
import { getSite, getUpcomingEvents, sendContactRequest } from './services/publicService.js'
import styles from './App.module.css'

export default function App() {
  const site = useApi(getSite)
  const events = useApi(getUpcomingEvents)
  const [contactResult, setContactResult] = useState('')

  // Envoie un formulaire vide exprès : le mock doit répondre 400 avec les erreurs par champ
  async function testContactError() {
    try {
      await sendContactRequest({ subject: 'event', fullName: '', reach: '', message: '', website: '' })
    } catch (error) {
      setContactResult(JSON.stringify(error))
    }
  }

  return (
    <main className={`container ${styles.page}`}>
      <p className={styles.eyebrow}>Phase 2 · Données</p>
      <h1 className={styles.title}>
        {site.isLoading ? 'Chargement…' : site.data?.artistName}
        <span className={styles.dot}>.</span>
      </h1>

      <div className={`glass ${styles.card}`}>
        {site.error && <p>Erreur : {site.error.message}</p>}
        {site.data && <p>Rôle : {site.data.hero.role.fr}</p>}
        {events.data && <p>Événements à venir : {events.data.length}</p>}
        {events.data?.[0] && <p>Prochain : {events.data[0].title} · {events.data[0].venue}</p>}
      </div>

      <div className={`glass ${styles.card}`}>
        <button type="button" className={styles.button} onClick={testContactError}>
          Tester une erreur 400 du formulaire de contact
        </button>
        {contactResult && <pre className={styles.code}>{contactResult}</pre>}
      </div>
    </main>
  )
}
