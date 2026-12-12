// Services.jsx — Section « Ce qu'il fait » : accordéon des 4 métiers à gauche,
// grande image à droite (collante sur desktop) avec une étiquette qui suit le métier ouvert.
// Un seul métier est ouvert à la fois, au clic, le premier par défaut. Pas de défilement automatique.
import { useState } from 'react'
import ErrorState from '../../components/ui/ErrorState.jsx'
import ImagePlaceholder from '../../components/ui/ImagePlaceholder.jsx'
import Loader from '../../components/ui/Loader.jsx'
import SectionHeading from '../../components/ui/SectionHeading.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getServices } from '../../services/publicService.js'
import ServiceItem from './ServiceItem.jsx'
import styles from './Services.module.css'
import { useReveal } from '../../hooks/useReveal.js'

// "1" → "01"
const number = (index) => String(index + 1).padStart(2, '0')

export default function Services({ onChooseSubject }) {
  const { t, pick } = useLanguage()
  const reveal = useReveal()
  const { data: services, isLoading, error, reload } = useApi(getServices)
  const [openIndex, setOpenIndex] = useState(0)
  const current = services?.[openIndex]

  // Pas de métier : la section n'a rien à montrer
  if (services && services.length === 0) return null

  return (
    <section id="services" aria-labelledby="services-title" className={`container ${styles.section}`}>
      <SectionHeading
        id="services-title"
        kicker={t('services.kicker')}
        title={t('services.title')}
        className={styles.heading}
      />

      {isLoading && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {services && (
        <div className={styles.layout}>
          <div ref={reveal} className={`reveal ${styles.list}`}>
            {services.map((service, index) => (
              <ServiceItem
                key={service.id}
                service={service}
                number={number(index)}
                isOpen={index === openIndex}
                onOpen={() => setOpenIndex(index)}
                onChooseSubject={onChooseSubject}
              />
            ))}
          </div>

          <div ref={reveal} className={`reveal ${styles.visual}`}>
            <ImagePlaceholder label={t('placeholder.action')} ratio="4/5" />
            {current && (
              <div className={`glass glass--strong ${styles.caption}`}>
                <span className={styles.captionNumber}>{number(openIndex)}</span>
                <div className={styles.captionText}>
                  <span className={styles.captionTitle}>{pick(current.title)}</span>
                  <span className={styles.captionWhere}>{pick(current.caption)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
