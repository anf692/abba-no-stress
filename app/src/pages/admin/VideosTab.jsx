// VideosTab.jsx — Onglet « Vidéos » des Médias : ajout d'une vidéo par son lien
// (la plateforme est détectée d'après l'adresse) et interrupteur afficher / masquer par vidéo.
import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Icon from '../../components/ui/Icon.jsx'
import ImagePlaceholder from '../../components/ui/ImagePlaceholder.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Toggle from '../../components/ui/Toggle.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { useForm } from '../../hooks/useForm.js'
import { addVideo, getAdminVideos, updateVideo } from '../../services/adminService.js'
import { videoPlatform } from '../../utils/security.js'
import { LIMITS, clean, validateVideoUrl } from '../../utils/validators.js'
import page from './AdminPage.module.css'
import styles from './MediaPage.module.css'

// Nom affiché de chaque plateforme
const PLATFORM_NAMES = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook', snapchat: 'Snapchat' }
const RULES = { url: validateVideoUrl }
const FORM_LIMITS = { url: LIMITS.link }

export default function VideosTab({ tabs, notify }) {
  const { t, pick } = useLanguage()
  const { data: videos, isLoading, error, reload } = useApi(getAdminVideos)
  const form = useForm({ url: '' }, RULES, FORM_LIMITS)
  // Champ simple (pas un Field) : l'erreur s'affiche à part, sous le formulaire
  const { error: urlError, ...urlField } = form.bind('url')
  const [isSending, setIsSending] = useState(false)

  // « TFM · YouTube » ; le nom de la plateforme n'est pas répété s'il est déjà la légende
  function captionOf(video) {
    const caption = pick(video.caption)
    const platform = PLATFORM_NAMES[video.platform]
    return [caption, caption === platform ? null : platform].filter(Boolean).join(' · ')
  }

  async function handleAdd(submitEvent) {
    submitEvent.preventDefault()
    if (isSending || form.validate().length > 0) return
    const url = clean(form.values.url)
    setIsSending(true)
    try {
      await addVideo({ title: t('admin.media.newVideo'), url, platform: videoPlatform(url) })
      notify(t('admin.media.videoAdded'))
      form.reset()
      reload()
    } catch (apiError) {
      notify(t(apiError.message), 'error')
    } finally {
      setIsSending(false)
    }
  }

  async function handleVisibility(video, isVisible) {
    try {
      await updateVideo(video.id, { isVisible })
      notify(t(isVisible ? 'admin.media.shown' : 'admin.media.hidden'))
      reload()
    } catch (apiError) {
      notify(t(apiError.message), 'error')
    }
  }

  return (
    <>
      <div className={styles.toolbar}>
        {tabs}
        <form ref={form.ref} className={styles.linkForm} onSubmit={handleAdd} noValidate>
          <label htmlFor="video-url" className="visually-hidden">
            {t('admin.media.videoUrl')}
          </label>
          <input
            id="video-url"
            type="url"
            className={styles.input}
            placeholder={t('admin.media.videoPlaceholder')}
            {...urlField}
            aria-invalid={urlError ? 'true' : undefined}
            aria-describedby={urlError ? 'video-url-error' : undefined}
          />
          <Button type="submit" className={page.adminButton} disabled={isSending}>
            {t('admin.media.add')}
          </Button>
          {urlError && (
            <p id="video-url-error" className={page.fieldError}>
              {urlError}
            </p>
          )}
        </form>
      </div>

      {isLoading && !videos && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {videos && videos.length === 0 && <p className={page.empty}>{t('admin.media.noVideos')}</p>}

      {videos && videos.length > 0 && (
        <ul className={styles.grid}>
          {videos.map((video) => (
            <li key={video.id} className={`glass glass--strong ${styles.card}`}>
              <div className={styles.thumb}>
                <ImagePlaceholder src={video.thumbnail} alt="" ratio="16/10" />
                <span aria-hidden="true" className={styles.play}>
                  <Icon name="play" size={18} />
                </span>
              </div>
              <div className={styles.cardInfo}>
                <span className={styles.cardText}>
                  <span className={styles.cardTitle}>{video.title}</span>
                  <span className={styles.cardCaption}>{captionOf(video)}</span>
                </span>
                <Toggle
                  label={t('admin.media.showVideo', { title: video.title })}
                  showLabel={false}
                  checked={video.isVisible}
                  onChange={(isVisible) => handleVisibility(video, isVisible)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
