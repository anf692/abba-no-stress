// PartnersTab.jsx — Onglet « Partenaires » des Médias : logos des partenaires
// et formulaire d'ajout (nom + logo PNG, JPG ou WebP de 2 Mo maximum, jamais de SVG).
import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { useForm } from '../../hooks/useForm.js'
import { getAdminPartners, uploadPartner } from '../../services/adminService.js'
import { checkFile } from '../../utils/security.js'
import { LIMITS, clean, requiredText } from '../../utils/validators.js'
import page from './AdminPage.module.css'
import styles from './MediaPage.module.css'

const MAX_MEGABYTES = 2
const RULES = { name: (value) => requiredText(value, LIMITS.partnerName) }
const FORM_LIMITS = { name: LIMITS.partnerName }

export default function PartnersTab({ tabs, notify }) {
  const { t } = useLanguage()
  const { data: partners, isLoading, error, reload } = useApi(getAdminPartners)
  const form = useForm({ name: '' }, RULES, FORM_LIMITS)
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [isSending, setIsSending] = useState(false)
  // Champ simple (pas un Field) : l'erreur s'affiche à part, sous le formulaire
  const { error: nameError, ...nameField } = form.bind('name')

  // Message d'erreur du fichier, ou '' s'il convient
  const fileProblem = (chosen) => {
    const problem = checkFile(chosen, MAX_MEGABYTES)
    return problem ? t(problem, { max: MAX_MEGABYTES }) : ''
  }

  function handleFile(changeEvent) {
    const chosen = changeEvent.target.files[0] ?? null
    setFile(chosen)
    setFileError(chosen ? fileProblem(chosen) : '')
  }

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault()
    const problem = fileProblem(file)
    setFileError(problem)
    const invalidFields = form.validate()
    if (isSending || problem || invalidFields.length > 0) return

    setIsSending(true)
    try {
      await uploadPartner(clean(form.values.name), file)
      notify(t('admin.media.partnerAdded'))
      form.reset()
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
        <form ref={form.ref} className={styles.partnerForm} onSubmit={handleSubmit} noValidate>
          <label htmlFor="partner-name" className="visually-hidden">
            {t('admin.media.partnerName')}
          </label>
          <input
            id="partner-name"
            className={styles.input}
            placeholder={t('admin.media.partnerName')}
            {...nameField}
            aria-invalid={nameError ? 'true' : undefined}
            aria-describedby={nameError ? 'partner-name-error' : undefined}
          />
          <label className={styles.fileField}>
            <span className={page.hint}>{t('admin.media.partnerLogo')}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              aria-invalid={fileError ? 'true' : undefined}
              aria-describedby={fileError ? 'partner-file-error' : undefined}
              onChange={handleFile}
            />
          </label>
          <Button type="submit" className={page.adminButton} disabled={isSending}>
            {t('admin.media.addPartner')}
          </Button>
          {nameError && (
            <p id="partner-name-error" className={page.fieldError}>
              {nameError}
            </p>
          )}
          {fileError && (
            <p id="partner-file-error" className={page.fieldError}>
              {fileError}
            </p>
          )}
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
