// EventCard.jsx — Grande carte d'un événement : affiche, titre, compte à rebours,
// date, lieu, portes, dress code, tarifs, billetterie et numéros de réservation.
// Une information absente (null) n'est pas affichée.
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import ImagePlaceholder from '../../components/ui/ImagePlaceholder.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { formatLongDate, formatPhone, formatPrice, formatTime, phoneUrl } from '../../utils/format.js'
import Countdown from './Countdown.jsx'
import styles from './Agenda.module.css'
import { useReveal } from '../../hooks/useReveal.js'

export default function EventCard({ event }) {
  const { t, pick, lang } = useLanguage()
  const reveal = useReveal()
  const venue = [event.venue, event.city].filter(Boolean).join(', ')
  const dressCode = pick(event.dressCode)

  // Lignes d'information : on ne garde que celles qui ont une valeur
  const details = [
    { icon: 'calendar', text: formatLongDate(event.startsAt, lang) },
    { icon: 'pin', text: venue },
    { icon: 'clock', text: event.doorsOpenAt && t('agenda.doors', { time: formatTime(event.doorsOpenAt, lang) }) },
    { icon: 'shirt', text: dressCode && t('agenda.dressCode', { value: dressCode.toLowerCase() }) },
  ].filter((detail) => detail.text)

  return (
    <article ref={reveal} className={`reveal glass ${styles.card}`}>
      <ImagePlaceholder
        src={event.poster}
        alt={t('agenda.posterAlt', { title: event.title })}
        label={event.title}
        ratio="399/501"
        className={styles.poster}
      />

      <div className={styles.body}>
        <div className={styles.titles}>
          <span className={styles.badge}>{t('agenda.next')}</span>
          <h3 className={styles.title}>{event.title}</h3>
          {pick(event.subtitle) && <span className={styles.subtitle}>{pick(event.subtitle)}</span>}
        </div>

        {event.startsAt && <Countdown date={event.startsAt} />}

        <ul className={styles.details}>
          {details.map((detail) => (
            <li key={detail.icon} className={styles.detail}>
              <Icon name={detail.icon} size={20} strokeWidth={1.6} />
              {detail.text}
            </li>
          ))}
        </ul>

        {event.prices.length > 0 && (
          <ul className={styles.prices}>
            {event.prices.map((price) => (
              <li key={pick(price.label)} className={styles.price}>
                {pick(price.label)} · <strong>{formatPrice(price.amount, lang)}</strong>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.buttons}>
          {event.ticketUrl && (
            <Button href={event.ticketUrl} target="_blank" rel="noopener noreferrer" icon="arrowUpRight" className={styles.ticket}>
              {t('agenda.buy')}
            </Button>
          )}
          {event.bookingPhones.map((phone) => (
            <Button key={phone} href={phoneUrl(phone)} variant="secondary" className={styles.phone}>
              {formatPhone(phone)}
            </Button>
          ))}
        </div>
      </div>
    </article>
  )
}
