// SubjectTag.jsx — Pastille colorée du sujet d'une demande :
// Événement (jaune), Collaboration (vert), Presse (bleu), Autre (discrète).
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import styles from './SubjectTag.module.css'

export default function SubjectTag({ subject }) {
  const { t } = useLanguage()
  // Un sujet inconnu est affiché comme « Autre »
  const known = ['event', 'collab', 'press'].includes(subject) ? subject : 'other'

  return <span className={`${styles.tag} ${styles[known]}`}>{t(`contact.subject.${known}`)}</span>
}
