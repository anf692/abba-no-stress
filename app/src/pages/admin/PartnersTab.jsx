// PartnersTab.jsx — Onglet « Partenaires » des Médias : logos des partenaires
// et formulaire d'ajout (nom + fichier du logo).
import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getAdminPartners, uploadPartner } from '../../services/adminService.js'
import page from './AdminPage.module.css'
import styles from './MediaPage.module.css'

export default function PartnersTab({ tabs, notify }) {
  const { t } = useLanguage()
  const { data: partners, isLoading, error, reload } = useApi(getAdminPartners)
  const [name, setName] = useState('')
  const [file, setFile] = useState(null)
  const [isSending, setIsSending] = useState(false)

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault()
    setIsSending(true)
    try {
      await uploadPartner(name, file)
      notify(t('admin.media.partnerAdded'))
      setName('')
      setFile(null)
      submitEvent.target.reset()
      reload()
    } catch (apiError) {
      notify(t(apiError.message), 'error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <>
      <div className={styles.toolbar}>
        {tabs}
        <form className={styles.partnerForm} onSubmit={handleSubmit} noValidate>
          <label htmlFor="partner-name" className="visually-hidden">
            {t('admin.media.partnerName')}
          </label>
          <input
            id="partner-name"
            className={styles.input}
            placeholder={t('admin.media.partnerName')}
            value={name}
            maxLength={80}
            onChange={(changeEvent) => setName(changeEvent.target.value)}
          />
          <label className={styles.fileField}>
            <span className={page.hint}>{t('admin.media.partnerLogo')}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(changeEvent) => setFile(changeEvent.target.files[0] ?? null)}
            />
          </label>
          <Button type="submit" className={page.adminButton} disabled={isSending || !name.trim() || !file}>
            {t('admin.media.addPartner')}
          </Button>
        </form>
      </div>

      {isLoading && !partners && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {partners && partners.length === 0 && <p className={page.empty}>{t('admin.media.noPartners')}</p>}

      {partners && partners.length > 0 && (
        <ul className={styles.grid}>
          {partners.map((partner) => (
            <li key={partner.id} className={`glass ${styles.partner}`}>
              {partner.logo ? <img src={partner.logo} alt={partner.name} className={styles.partnerLogo} /> : partner.name}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
