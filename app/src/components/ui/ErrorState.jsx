// ErrorState.jsx — Message d'erreur simple avec un bouton « Réessayer ».
// error : l'erreur de l'API ({ status, message, fieldErrors }) ; message est une clé de traduction.
// onRetry : fonction appelée par le bouton (en général "reload" de useApi).
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import Button from './Button.jsx'
import styles from './ErrorState.module.css'

export default function ErrorState({ error, onRetry }) {
  const { t } = useLanguage()
  return (
    <div className={styles.box} role="alert">
      <p className={styles.text}>{t(error?.message || 'errors.generic')}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  )
}
