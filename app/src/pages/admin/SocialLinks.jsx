// SocialLinks.jsx — Bloc « Réseaux sociaux » de la page Contenus : un champ de lien par réseau,
// avec son icône, et le message d'erreur dessous si le lien ne mène pas au bon site.
// form : le formulaire de ContentForm (useForm), où chaque réseau a son champ (instagram, tiktok…).
import Icon from '../../components/ui/Icon.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import page from './AdminPage.module.css'
import styles from './ContentForm.module.css'

export default function SocialLinks({ socials, form }) {
  const { t } = useLanguage()

  return (
    <section aria-labelledby="socials-title" className={`glass glass--strong ${page.panel}`}>
      <h2 id="socials-title" className={page.panelTitle}>
        {t('admin.content.socials')}
      </h2>
      {socials.map((social) => {
        const id = `social-${social.platform}`
        // Champ simple (pas un Field) : l'erreur s'affiche à part, sous la ligne
        const { error, ...field } = form.bind(social.platform)
        return (
          <div key={social.platform}>
            <div className={styles.social}>
              <span aria-hidden="true" className={styles.socialIcon}>
                <Icon name={social.platform} size={18} />
              </span>
              <label htmlFor={id} className="visually-hidden">
                {t('admin.content.socialLink', { network: social.label })}
              </label>
              <input
                id={id}
                type="url"
                className={styles.socialInput}
                placeholder={`https://${social.platform}.com/…`}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                {...field}
              />
            </div>
            {error && (
              <p id={`${id}-error`} className={`${page.fieldError} ${styles.socialError}`}>
                {error}
              </p>
            )}
          </div>
        )
      })}
    </section>
  )
}
