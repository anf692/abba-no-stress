// useApi.js — Charge des données et suit leur état : chargement, erreur, résultat.
//
// Exemple d'utilisation dans un composant :
//
//   import { useApi } from '../hooks/useApi.js'
//   import { getSite } from '../services/publicService.js'
//
//   const { data: site, isLoading, error, reload } = useApi(getSite)
//
//   if (isLoading) return <Loader />
//   if (error) return <ErrorState message={t(error.message)} onRetry={reload} />
//   return <h1>{site.artistName}</h1>
//
// Avec un paramètre, on prépare la fonction avec useCallback : elle change quand
// le paramètre change, et useApi recharge alors les données.
//
//   const loadRequests = useCallback((signal) => getRequests({ subject }, signal), [subject])
//   const { data: requests } = useApi(loadRequests)
import { useCallback, useEffect, useState } from 'react'

export function useApi(loader) {
  const [reloadCount, setReloadCount] = useState(0)
  // Le dernier résultat reçu, avec la requête (loader + reloadCount) qui l'a produit
  const [result, setResult] = useState({ loader: null, reloadCount: -1, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()

    loader(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ loader, reloadCount, data, error: null })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ loader, reloadCount, data: null, error })
      })

    // Le composant disparaît (ou la requête change) : on annule la requête en cours
    return () => controller.abort()
  }, [loader, reloadCount])

  // On charge tant que le résultat reçu ne correspond pas à la requête actuelle
  const isLoading = result.loader !== loader || result.reloadCount !== reloadCount

  // Bouton « Réessayer » : relance le chargement
  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  return { data: result.data, error: isLoading ? null : result.error, isLoading, reload }
}
