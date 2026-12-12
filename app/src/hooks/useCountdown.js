// useCountdown.js — Jours, heures, minutes et secondes restants jusqu'à une date.
// Se met à jour chaque seconde. Exemple : const { days, hours } = useCountdown('2026-12-19T18:00:00Z')
import { useEffect, useState } from 'react'

// "7" → "07"
const twoDigits = (number) => String(number).padStart(2, '0')

export function useCountdown(isoDate) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    // On arrête le minuteur quand le composant disparaît
    return () => clearInterval(timer)
  }, [])

  const left = Math.max(0, new Date(isoDate).getTime() - now) || 0
  return {
    days: twoDigits(Math.floor(left / 86400000)),
    hours: twoDigits(Math.floor(left / 3600000) % 24),
    minutes: twoDigits(Math.floor(left / 60000) % 60),
    seconds: twoDigits(Math.floor(left / 1000) % 60),
    isOver: left === 0,
  }
}
