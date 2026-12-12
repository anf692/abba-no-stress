// PosterPicker.jsx — Bloc « Affiche » du formulaire de l'Agenda : aperçu de l'affiche
// et bouton pour en envoyer une nouvelle (JPG, PNG ou WebP, 5 Mo maximum).
// Un événement pas encore enregistré n'a pas d'identifiant : on ne peut pas encore envoyer d'affiche.
import { useEffect, useState } from 'react'
import ImagePlaceholder from '../../components/ui/ImagePlaceholder.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { uploadEventPoster } from '../../services/adminService.js'
import { checkFile } from '../../utils/security.js'
import page from './AdminPage.module.css'
import styles from './EventForm.module.css'

const MAX_MEGABYTES = 5

export default function PosterPicker({ event, notify }) {
  const { t } = useLanguage()
  const [isSending, setIsSending] = useState(false)
  // Aperçu local du fichier envoyé (adresse "blob:" créée par le navigateur)
  const [preview, setPreview] = useState(null)

  // L'adresse d'aperçu occupe de la mémoire : on la libère quand elle change ou au démontage
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  async function handleFile(changeEvent) {
    const file = changeEvent.target.files[0]
    // On vide le champ : choisir deux fois le même fichier relance bien l'envoi
    changeEvent.target.value = ''
    if (!file) return

    const problem = checkFile(file, MAX_MEGABYTES)
    if (problem) {
      notify(t('admin.media.fileRefused', { name: file.name, reason: t(problem, { max: MAX_MEGABYTES }) }), 'error')
      return
    }

    setIsSending(true)
    try {
      await uploadEventPoster(event.id, file)
      setPreview(URL.createObjectURL(file))
      notify(t('admin.agenda.posterSaved'))
    } catch (error) {
      notify(t(error.message), 'error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className={styles.poster}>
      <ImagePlaceholder src={preview ?? event?.poster} alt="" label={t('admin.agenda.poster')} ratio="4/5" className={styles.posterImage} />
      <div className={styles.posterText}>
        <span className={styles.posterTitle}>{t('admin.agenda.poster')}</span>
        <span className={page.hint}>{t('admin.agenda.posterHint')}</span>
        {event ? (
          // Le vrai champ fichier est caché ; son libellé sert de bouton
          <label className={`${styles.fileButton} ${isSending ? styles.busy : ''}`}>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="visually-hidden"
              disabled={isSending}
              onChange={handleFile}
            />
            {t(event.poster || preview ? 'admin.agenda.changePoster' : 'admin.agenda.addPoster')}
          </label>
        ) : (
          <span className={page.hint}>{t('admin.agenda.posterLater')}</span>
        )}
      </div>
    </div>
  )
}
