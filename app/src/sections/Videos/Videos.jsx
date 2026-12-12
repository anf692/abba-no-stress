// Videos.jsx — Section « Vidéos » : bloc « Suivre Abba » avec ses réseaux,
// puis carrousel horizontal de vidéos (format paysage ou portrait selon les données).
import ErrorState from '../../components/ui/ErrorState.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Loader from '../../components/ui/Loader.jsx'
import SectionHeading from '../../components/ui/SectionHeading.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getVideos } from '../../services/publicService.js'
import VideoCard from './VideoCard.jsx'
import styles from './Videos.module.css'
import { useReveal } from '../../hooks/useReveal.js'

export default function Videos({ socials }) {
  const { t } = useLanguage()
  const reveal = useReveal()
  const { data: videos, isLoading, error, reload } = useApi(getVideos)
  // Un réseau sans lien (null) n'est pas affiché
  const links = socials.filter((social) => social.url)

  if (videos && videos.length === 0) return null

  return (
    <section id="videos" aria-labelledby="videos-title" className={styles.section}>
      <div className={`container ${styles.header}`}>
        <SectionHeading id="videos-title" title={t('videos.title')} />

        {links.length > 0 && (
          <div ref={reveal} className={`reveal glass ${styles.follow}`}>
            <span className={styles.followLabel}>{t('videos.follow')}</span>
            {links.map((social) => (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className={styles.social}
              >
                <Icon name={social.platform} size={20} strokeWidth={1.6} />
              </a>
            ))}
          </div>
        )}
      </div>

      {isLoading && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {videos && (
        // tabIndex : la zone qui défile peut recevoir le focus et défiler avec les flèches du clavier
        <div ref={reveal} className={`reveal ${styles.carousel}`} role="region" aria-label={t('videos.carousel')} tabIndex={0}>
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </section>
  )
}
