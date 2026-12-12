// PhotosTab.jsx — Onglet « Photos » des Médias : photos de la galerie et envoi de nouvelles photos
// (plusieurs fichiers d'un coup, une requête par fichier).
// Chaque fichier est vérifié avant l'envoi : JPG, PNG ou WebP, 8 Mo maximum, 20 fichiers par envoi.
import { useState } from 'react'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Icon from '../../components/ui/Icon.jsx'
import ImagePlaceholder from '../../components/ui/ImagePlaceholder.jsx'
import Loader from '../../components/ui/Loader.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getAdminGallery, uploadPhoto } from '../../services/adminService.js'
import { checkFile } from '../../utils/security.js'
import page from './AdminPage.module.css'
import styles from './MediaPage.module.css'

const MAX_MEGABYTES = 8
const MAX_FILES = 20

export default function PhotosTab({ tabs, notify }) {
  const { t, pick } = useLanguage()
  const { data: photos, isLoading, error, reload } = useApi(getAdminGallery)
  const [isSending, setIsSending] = useState(false)

  async function handleFiles(changeEvent) {
    const files = [...changeEvent.target.files]
    changeEvent.target.value = ''
    if (files.length === 0) return
    if (files.length > MAX_FILES) {
      notify(t('errors.tooManyFiles', { max: MAX_FILES }), 'error')
      return
    }
    // Un seul fichier refusé : rien n'est envoyé, on dit lequel et pourquoi
    for (const photo of files) {
      const problem = checkFile(photo, MAX_MEGABYTES)
      if (problem) {
        notify(t('admin.media.fileRefused', { name: photo.name, reason: t(problem, { max: MAX_MEGABYTES }) }), 'error')
        return
      }
    }
    setIsSending(true)
    try {
      for (const file of files) await uploadPhoto(file)
      notify(t('admin.media.photosAdded', { count: files.length }))
      reload()
    } catch (apiError) {
      notify(t(apiError.message), 'error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <>
      <div className={styles.toolbar}>
        {tabs}
        <div className={styles.upload}>
          <span className={page.hint}>{t('admin.media.photosHint')}</span>
          {/* Le vrai champ fichier est caché ; son libellé sert de bouton */}
          <label className={`${styles.uploadButton} ${isSending ? styles.busy : ''}`}>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              multiple
              className="visually-hidden"
              disabled={isSending}
              onChange={handleFiles}
            />
            <Icon name="upload" size={18} strokeWidth={2} />
            {t('admin.media.addPhotos')}
          </label>
        </div>
      </div>

      {isLoading && !photos && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {photos && photos.length === 0 && <p className={page.empty}>{t('admin.media.noPhotos')}</p>}

      {photos && photos.length > 0 && (
        <ul className={styles.grid}>
          {photos.map((photo) => (
            <li key={photo.id} className={styles.photo}>
              <ImagePlaceholder src={photo.image} alt={pick(photo.alt)} label={t('placeholder.photo')} ratio="1/1" />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
