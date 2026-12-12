// useCooldown.js — Compte à rebours qui bloque un bouton pendant un moment.
// Exemple : const cooldown = useCooldown() ; cooldown.start(30) après un envoi ;
// le bouton reste désactivé tant que cooldown.secondsLeft > 0.
import { useEffect, useState } from 'react'

export function useCooldown() {
  const [secondsLeft, setSecondsLeft] = useState(0)

  // Retire une seconde chaque seconde, jusqu'à 0
  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  return { secondsLeft, start: setSecondsLeft }
}
