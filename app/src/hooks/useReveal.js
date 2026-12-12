// useReveal.js — Fait apparaître des blocs quand ils entrent à l'écran.
// Utilisation : const reveal = useReveal()
//               <div ref={reveal} className="reveal">…</div>
// Le même « reveal » peut servir pour plusieurs éléments d'un composant.
// Quand un élément devient visible, on lui ajoute la classe .is-visible (voir motion.css).
import { useCallback, useEffect, useRef } from 'react'

// Les très vieux navigateurs n'ont pas IntersectionObserver : on y affiche tout directement
const canObserve = typeof window !== 'undefined' && 'IntersectionObserver' in window

export function useReveal() {
  // Éléments pas encore apparus, et l'observateur qui les surveille
  const waitingRef = useRef(new Set())
  const observerRef = useRef(null)

  // L'observateur est créé une fois le composant affiché, puis arrêté quand il disparaît
  useEffect(() => {
    if (!canObserve) return undefined
    const waiting = waitingRef.current

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          waiting.delete(entry.target)
          observer.unobserve(entry.target)
        })
      },
      // Se déclenche un peu avant que le bloc soit entièrement entré
      { rootMargin: '0px 0px -8% 0px' },
    )
    observerRef.current = observer
    waiting.forEach((element) => observer.observe(element))

    return () => {
      observer.disconnect()
      observerRef.current = null
    }
  }, [])

  // React appelle cette fonction avec chaque élément qui porte ref={reveal}
  return useCallback((element) => {
    if (!element || element.classList.contains('is-visible')) return
    if (!canObserve) {
      element.classList.add('is-visible')
      return
    }
    waitingRef.current.add(element)
    // Élément arrivé après coup (données chargées plus tard) : on le surveille tout de suite
    if (observerRef.current) observerRef.current.observe(element)
  }, [])
}
