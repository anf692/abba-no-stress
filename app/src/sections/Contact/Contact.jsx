// Contact.jsx — Section « Travaillons ensemble. » : WhatsApp, e-mail et réseaux à gauche,
// formulaire de demande à droite. Une coordonnée inconnue (null) n'est pas affichée.
// subject / onSubjectChange : sujet choisi, partagé avec les autres sections (bouton « Le réserver »…).
import Icon from '../../components/ui/Icon.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { formatPhone } from '../../utils/format.js'
import { mailtoUrl, whatsappUrl } from '../../utils/security.js'
import ContactForm from './ContactForm.jsx'
import styles from './Contact.module.css'
import { useReveal } from '../../hooks/useReveal.js'

export default function Contact({ site, subject, onSubjectChange }) {
  const { t } = useLanguage()
  const reveal = useReveal()
  const whatsapp = whatsappUrl(site.contact.whatsapp)
  const email = mailtoUrl(site.contact.email)
  const socials = site.socials.filter((social) => social.url)

  return (
    <section id="contact" aria-labelledby="contact-title" className={`container ${styles.section}`}>
      <div aria-hidden="true" className={`float ${styles.shape}`} />

      <div ref={reveal} className={`reveal ${styles.intro}`}>
        <h2 id="contact-title" className={styles.title}>
          {t('contact.title')}
        </h2>
        <p className={styles.text}>{t('contact.text')}</p>

        {(whatsapp || email) && (
          <div className={styles.channels}>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={styles.channel}>
                <Icon name="phone" size={20} strokeWidth={1.6} />
                {formatPhone(site.contact.whatsapp)}
              </a>
            )}
            {email && (
              <a href={email} className={styles.channel}>
                <Icon name="mail" size={20} strokeWidth={1.6} />
                {site.contact.email}
              </a>
            )}
          </div>
        )}

        {socials.length > 0 && (
          <div className={styles.socials}>
            {socials.map((social) => (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className={`glass ${styles.social}`}
              >
                <Icon name={social.platform} size={20} strokeWidth={1.6} />
              </a>
            ))}
          </div>
        )}
      </div>

      <ContactForm subject={subject} onSubjectChange={onSubjectChange} />
    </section>
  )
}
