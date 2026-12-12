// PosterPicker.jsx — Bloc « Affiche » du formulaire de l'Agenda : aperçu de l'affiche
// et bouton pour en envoyer une nouvelle (JPG ou PNG).
// Un événement pas encore enregistré n'a pas d'identifiant : on ne peut pas encore envoyer d'affiche.
import { useState } from 'react'
import ImagePlaceholder from '../../components/ui/ImagePlaceholder.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { uploadEventPoster } from '../../services/adminService.js'
import page from './AdminPage.module.css'
import styles from './EventForm.module.css'

export default function PosterPicker({ event, notify }) {
  const { t } = useLanguage()
  const [isSending, setIsSending] = useState(false)

  async function handleFile(changeEvent) {
    const file = changeEvent.target.files[0]
    // On vide le champ : choisir deux fois le même fichier relance bien l'envoi
    changeEvent.target.value = ''
    if (!file) return
    setIsSending(true)
    try {
      await uploadEventPoster(event.id, file)
      notify(t('admin.agenda.posterSaved'))
    } catch (error) {
      notify(t(error.message), 'error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className={styles.poster}>
      <ImagePlaceholder src={event?.poster} alt="" label={t('admin.agenda.poster')} ratio="4/5" className={styles.posterImage} />
      <div className={styles.posterText}>
        <span className={styles.posterTitle}>{t('admin.agenda.poster')}</span>
        <span className={page.hint}>{t('admin.agenda.posterHint')}</span>
        {event ? (
          // Le vrai champ fichier est caché ; son libellé sert de bouton
          <label className={`${styles.fileButton} ${isSending ? styles.busy : ''}`}>
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="visually-hidden"
              disabled={isSending}
              onChange={handleFile}
            />
            {t(event.poster ? 'admin.agenda.changePoster' : 'admin.agenda.addPoster')}
          </label>
        ) : (
          <span className={page.hint}>{t('admin.agenda.posterLater')}</span>
        )}
      </div>
    </div>
  )
}
