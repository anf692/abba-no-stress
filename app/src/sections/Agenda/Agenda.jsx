// Agenda.jsx — Section « Agenda » : charge les événements à venir et met en avant
// celui « à la une » (sinon le plus proche). Gère les 3 états : chargement, erreur, vide.
import ErrorState from '../../components/ui/ErrorState.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Loader from '../../components/ui/Loader.jsx'
import SectionHeading from '../../components/ui/SectionHeading.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getUpcomingEvents } from '../../services/publicService.js'
import EventCard from './EventCard.jsx'
import styles from './Agenda.module.css'
import { useReveal } from '../../hooks/useReveal.js'

export default function Agenda({ onChooseSubject }) {
  const { t } = useLanguage()
  const reveal = useReveal()
  const { data: events, isLoading, error, reload } = useApi(getUpcomingEvents)
  const featured = events?.find((event) => event.isFeatured) ?? events?.[0]

  return (
    <section id="agenda" aria-labelledby="agenda-title" className={`container ${styles.section}`}>
      <SectionHeading id="agenda-title" kicker={t('agenda.kicker')} title={t('nav.agenda')} className={styles.heading} />

      {isLoading && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {events && !featured && <p className={styles.empty}>{t('agenda.empty')}</p>}
      {featured && <EventCard event={featured} />}

      <a ref={reveal} href="/#contact" className={`reveal ${styles.organise}`} onClick={() => onChooseSubject('event')}>
        {t('agenda.organise')}
        <Icon name="arrowRight" size={18} strokeWidth={2} />
      </a>
    </section>
  )
}
