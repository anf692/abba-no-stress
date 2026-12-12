// RequestDetail.jsx — Détail d'une demande : sujet, nom, contact, date souhaitée, message,
// et les boutons « Répondre sur WhatsApp » (lien wa.me), « Répondre par e-mail » (mailto:)
// et « Marquer comme traitée ». Un bouton de réponse n'apparaît que si le contact est valide.
import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import SubjectTag from '../../components/ui/SubjectTag.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { updateRequestStatus } from '../../services/adminService.js'
import { formatDate, formatRequestDate } from '../../utils/format.js'
import { mailtoUrl, whatsappUrl } from '../../utils/security.js'
import page from './AdminPage.module.css'
import styles from './RequestDetail.module.css'

export default function RequestDetail({ request, notify, onStatusChange }) {
  const { t, lang } = useLanguage()
  const [isSaving, setIsSaving] = useState(false)
  const dateLabels = { today: t('admin.today'), yesterday: t('admin.yesterday') }

  // Le contact est soit un numéro, soit un e-mail : un seul des deux liens existe
  const isEmail = request.reach.includes('@')
  const whatsapp = isEmail ? null : whatsappUrl(request.reach)
  const email = isEmail ? mailtoUrl(request.reach) : null
  const isDone = request.status === 'done'

  async function toggleStatus() {
    setIsSaving(true)
    try {
      await updateRequestStatus(request.id, isDone ? 'new' : 'done')
      notify(t(isDone ? 'admin.requests.markedNew' : 'admin.requests.markedDone'))
      onStatusChange()
    } catch (error) {
      notify(t(error.message), 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <article aria-labelledby="request-name" className={`glass glass--strong ${styles.detail}`}>
      <div className={styles.top}>
        <SubjectTag subject={request.subject} />
        <span className={styles.date}>{formatRequestDate(request.createdAt, lang, dateLabels)}</span>
      </div>

      <h2 id="request-name" className={styles.name}>
        {request.fullName}
      </h2>
      {request.summary && <p className={styles.summary}>{request.summary}</p>}

      <dl className={styles.infos}>
        <div className={styles.info}>
          <dt>{t('admin.requests.contact')}</dt>
          <dd>{request.reach}</dd>
        </div>
        <div className={styles.info}>
          <dt>{t('admin.requests.preferredDate')}</dt>
          <dd>{formatDate(request.preferredDate, lang)}</dd>
        </div>
      </dl>

      <p className={styles.message}>{request.message}</p>

      <div className={page.actions}>
        {whatsapp && (
          <Button href={whatsapp} target="_blank" rel="noopener noreferrer" iconStart="phone" className={page.adminButton}>
            {t('admin.requests.replyWhatsapp')}
          </Button>
        )}
        {email && (
          <Button href={email} variant={whatsapp ? 'outline' : 'primary'} iconStart="mail" className={page.adminButton}>
            {t('admin.requests.replyEmail')}
          </Button>
        )}
      </div>
      <div className={page.actions}>
        <Button variant="outline" iconStart="check" className={page.adminButton} disabled={isSaving} onClick={toggleStatus}>
          {t(isDone ? 'admin.requests.markNew' : 'admin.requests.markDone')}
        </Button>
      </div>
    </article>
  )
}
