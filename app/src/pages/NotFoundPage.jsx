// NotFoundPage.jsx — Page affichée pour une adresse qui n'existe pas.
import Button from '../components/ui/Button.jsx'
import { useLanguage } from '../contexts/LanguageContext.jsx'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  const { t } = useLanguage()

  return (
    <main className={`container ${styles.page}`}>
      <p className={styles.code} aria-hidden="true">404</p>
      <h1 className={styles.title}>{t('notFound.title')}</h1>
      <p className={styles.text}>{t('notFound.text')}</p>
      <Button href="/">{t('notFound.back')}</Button>
    </main>
  )
}
