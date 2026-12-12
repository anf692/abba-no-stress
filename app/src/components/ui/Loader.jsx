// Loader.jsx — Indicateur de chargement : un cercle qui tourne + le texte « Chargement… »
// (le texte est caché à l'écran mais lu par les lecteurs d'écran).
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import styles from './Loader.module.css'

export default function Loader() {
  const { t } = useLanguage()
  return (
    <div className={styles.loader} role="status">
      <span className={styles.circle} aria-hidden="true" />
      <span className="visually-hidden">{t('common.loading')}</span>
    </div>
  )
}
