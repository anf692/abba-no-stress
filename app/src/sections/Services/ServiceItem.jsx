// ServiceItem.jsx — Une ligne de l'accordéon « Ce qu'il fait ».
// Le bouton ouvre la ligne (aria-expanded) ; le « + » tourne en « × » quand elle est ouverte.
// Le bouton d'action mène au formulaire de contact avec le bon sujet présélectionné, ou à l'agenda.
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import styles from './Services.module.css'

export default function ServiceItem({ service, number, isOpen, onOpen, onChooseSubject }) {
  const { pick } = useLanguage()
  const panelId = `service-panel-${service.id}`
  const goesToAgenda = service.cta.target === 'agenda'

  function handleAction() {
    if (!goesToAgenda && service.cta.subject) onChooseSubject(service.cta.subject)
  }

  return (
    <div className={`${styles.item} ${isOpen ? styles.open : ''}`}>
      <button type="button" className={styles.row} aria-expanded={isOpen} aria-controls={panelId} onClick={onOpen}>
        <span className={styles.number}>{number}</span>
        <span className={styles.name}>{pick(service.title)}</span>
        <span className={styles.toggle}>
          <Icon name="plus" size={22} strokeWidth={1.6} />
        </span>
      </button>

      {isOpen && (
        <div id={panelId} className={styles.panel}>
          <p className={styles.description}>{pick(service.description)}</p>
          <ul className={styles.proofs}>
            {service.proofs.map((proof) => (
              <li key={pick(proof)} className={styles.proof}>
                {pick(proof)}
              </li>
            ))}
          </ul>
          <Button
            href={goesToAgenda ? '/#agenda' : '/#contact'}
            icon="arrowRight"
            className={styles.action}
            onClick={handleAction}
          >
            {pick(service.cta.label)}
          </Button>
        </div>
      )}
    </div>
  )
}
