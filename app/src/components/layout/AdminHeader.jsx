// AdminHeader.jsx — En-tête d'un écran du back-office : petite phrase, grand titre (h1),
// et le badge « Données d'exemple » tant que le site tourne sur les mocks (VITE_USE_MOCKS=true).
import { isUsingMocks } from '../../api/client.js'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import styles from './AdminHeader.module.css'

export default function AdminHeader({ kicker, title }) {
  const { t } = useLanguage()

  return (
    <header className={styles.header}>
      <div className={styles.titles}>
        <span className={styles.kicker}>{kicker}</span>
        <h1 className={styles.title}>{title}</h1>
      </div>
      {isUsingMocks && <span className={`glass glass--strong ${styles.badge}`}>{t('admin.sampleData')}</span>}
    </header>
  )
}
