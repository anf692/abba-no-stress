// VideoCard.jsx — Carte d'une vidéo : miniature, bouton « Lire », titre et légende.
// Sécurité et vie privée : rien n'est chargé depuis YouTube avant le clic.
// - YouTube : au clic, la miniature est remplacée par le lecteur (youtube-nocookie.com).
// - Autres plateformes : le bouton ouvre la vidéo dans un nouvel onglet.
// Sans lien (null), il n'y a pas de bouton « Lire ».
import { useState } from 'react'
import Icon from '../../components/ui/Icon.jsx'
import ImagePlaceholder from '../../components/ui/ImagePlaceholder.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { youtubeEmbedUrl } from '../../utils/security.js'
import styles from './Videos.module.css'

export default function VideoCard({ video }) {
  const { t, pick } = useLanguage()
  const [isPlaying, setIsPlaying] = useState(false)
  const embedUrl = youtubeEmbedUrl(video.url)
  const playLabel = t('videos.play', { title: video.title })

  return (
    <article className={`${styles.card} ${styles[video.format]}`}>
      {isPlaying ? (
        <iframe
          src={embedUrl}
          title={video.title}
          className={styles.player}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          sandbox="allow-scripts allow-same-origin allow-presentation"
          referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy"
        />
      ) : (
        <>
          <ImagePlaceholder src={video.thumbnail} alt="" label={t('placeholder.thumbnail')} className={styles.thumbnail} />

          {embedUrl && (
            <button type="button" className={`glass ${styles.play}`} aria-label={playLabel} onClick={() => setIsPlaying(true)}>
              <Icon name="play" size={18} />
            </button>
          )}
          {!embedUrl && video.url && (
            <a href={video.url} target="_blank" rel="noopener noreferrer" className={`glass ${styles.play}`} aria-label={playLabel}>
              <Icon name="play" size={18} />
            </a>
          )}

          <div className={`glass glass--strong ${styles.info}`}>
            <span className={styles.videoTitle}>{video.title}</span>
            <span className={styles.videoCaption}>{pick(video.caption)}</span>
          </div>
        </>
      )}
    </article>
  )
}
