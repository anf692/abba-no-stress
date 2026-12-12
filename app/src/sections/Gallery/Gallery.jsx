// Gallery.jsx — Section « Galerie » : grille décalée de photos.
// Les 4 premières photos forment une rangée en quinconce, les suivantes une rangée large.
// Chaque photo garde ses proportions (ratio venant de l'API). 2 colonnes sur mobile.
import ErrorState from '../../components/ui/ErrorState.jsx'
import ImagePlaceholder from '../../components/ui/ImagePlaceholder.jsx'
import Loader from '../../components/ui/Loader.jsx'
import SectionHeading from '../../components/ui/SectionHeading.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getGallery } from '../../services/publicService.js'
import styles from './Gallery.module.css'
import { useReveal } from '../../hooks/useReveal.js'

export default function Gallery() {
  const { t, pick } = useLanguage()
  const reveal = useReveal()
  const { data: photos, isLoading, error, reload } = useApi(getGallery)

  if (photos && photos.length === 0) return null

  // Affiche une liste de photos dans une grille
  const renderGrid = (list, gridClass) => (
    <div className={gridClass}>
      {list.map((photo) => (
        <figure key={photo.id} ref={reveal} className={`reveal ${styles.photo}`}>
          <ImagePlaceholder src={photo.image} alt={pick(photo.alt)} label={t('placeholder.photo')} ratio={photo.ratio} />
        </figure>
      ))}
    </div>
  )

  return (
    <section id="galerie" aria-labelledby="gallery-title" className={`container ${styles.section}`}>
      <SectionHeading id="gallery-title" title={t('gallery.title')} className={styles.heading} />

      {isLoading && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {photos && renderGrid(photos.slice(0, 4), styles.staggered)}
      {photos && photos.length > 4 && renderGrid(photos.slice(4), styles.wide)}
    </section>
  )
}
