// Countdown.jsx — Compte à rebours en direct (jours, heures, minutes, secondes).
// Les chiffres ont une largeur fixe (tabular-nums) pour ne pas « trembler » chaque seconde.
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useCountdown } from '../../hooks/useCountdown.js'
import styles from './Agenda.module.css'

export default function Countdown({ date }) {
  const { t } = useLanguage()
  const { days, hours, minutes, seconds } = useCountdown(date)

  const units = [
    { value: days, label: t('agenda.days') },
    { value: hours, label: t('agenda.hours') },
    { value: minutes, label: t('agenda.minutes') },
    { value: seconds, label: t('agenda.seconds') },
  ]

  return (
    <div role="timer" aria-label={t('agenda.countdownLabel')} className={styles.countdown}>
      {units.map((unit) => (
        <div key={unit.label} className={styles.unit}>
          <span className={styles.number}>{unit.value}</span>
          <span className={styles.unitLabel}>{unit.label}</span>
        </div>
      ))}
    </div>
  )
}
