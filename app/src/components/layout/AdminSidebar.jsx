// AdminSidebar.jsx — Barre latérale du back-office : logo, menu des 5 écrans (badge des
// demandes à traiter), puis en bas « Voir le site », le thème et la carte de l'utilisateur.
import { NavLink } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import styles from './AdminSidebar.module.css'

// Les écrans du back-office, dans l'ordre du menu
const LINKS = [
  { to: '/admin', icon: 'home', textKey: 'admin.nav.home' },
  { to: '/admin/demandes', icon: 'inbox', textKey: 'admin.nav.requests', showUnread: true },
  { to: '/admin/agenda', icon: 'calendar', textKey: 'admin.nav.agenda' },
  { to: '/admin/medias', icon: 'image', textKey: 'admin.nav.media' },
  { to: '/admin/contenus', icon: 'lines', textKey: 'admin.nav.content' },
]

export default function AdminSidebar({ logo, unread }) {
  const { t } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        {logo && <img src={logo} alt="No Stress events" className={styles.logo} />}
        <span className={styles.space}>{t('admin.space')}</span>
      </div>

      <nav aria-label={t('admin.nav.label')} className={styles.menu}>
        {LINKS.map((link) => (
          // "end" : « Accueil » n'est actif que sur /admin exactement
          <NavLink key={link.to} to={link.to} end className={styles.item}>
            <Icon name={link.icon} size={20} />
            <span className={styles.text}>{t(link.textKey)}</span>
            {link.showUnread && unread > 0 && (
              <span className={styles.badge} aria-label={t('admin.nav.unread', { count: unread })}>
                {unread}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className={styles.bottom}>
        <a href="/" target="_blank" rel="noopener noreferrer" className={styles.item}>
          <Icon name="external" size={20} />
          {t('admin.nav.viewSite')}
        </a>
        <button type="button" className={styles.item} onClick={toggleTheme}>
          <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={20} />
          {t(theme === 'dark' ? 'admin.nav.lightMode' : 'admin.nav.darkMode')}
        </button>

        {user && (
          <div className={`glass ${styles.user}`}>
            <span aria-hidden="true" className={styles.avatar}>
              {user.displayName.charAt(0)}
            </span>
            <span className={styles.who}>
              <span className={styles.name}>{user.displayName}</span>
              <span className={styles.role}>{t(`admin.role.${user.role}`)}</span>
            </span>
            <button type="button" className={styles.logout} onClick={logout} aria-label={t('admin.nav.logout')}>
              <Icon name="logout" size={18} />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
