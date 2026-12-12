// LoginPage.jsx — Connexion au back-office (/admin/login).
// Pas de maquette : carte en verre centrée, logo, deux champs, un bouton.
// Après la connexion, on revient à la page demandée (ou à l'accueil du back-office).
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import Field from '../../components/ui/Field.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { getSite } from '../../services/publicService.js'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  const { t } = useLanguage()
  const { user, login } = useAuth()
  // Le logo vient des contenus publics du site (lisibles sans connexion)
  const { data: site } = useApi(getSite)
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)

  // Page à ouvrir après la connexion (retenue par ProtectedRoute)
  const nextPage = location.state?.from ?? '/admin'

  // Déjà connecté : pas besoin de cette page
  if (user) return <Navigate to={nextPage} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSending(true)
    try {
      await login(username, password)
      navigate(nextPage, { replace: true })
    } catch (apiError) {
      // Message volontairement vague : on ne dit pas lequel des deux champs est faux
      setError(apiError.status === 400 || apiError.status === 401 ? t('admin.login.error') : t(apiError.message))
      setIsSending(false)
    }
  }

  return (
    <main id="contenu" className={styles.page}>
      <div aria-hidden="true" className={`${styles.shape} ${styles.sun}`} />
      <div aria-hidden="true" className={`${styles.shape} ${styles.circle}`} />

      <form className={`glass glass--strong ${styles.card}`} onSubmit={handleSubmit} noValidate>
        <div className={styles.brand}>
          {site?.logo && <img src={site.logo} alt="No Stress events" className={styles.logo} />}
          <span className={styles.space}>{t('admin.space')}</span>
        </div>
        <h1 className={styles.title}>{t('admin.login.title')}</h1>

        <Field
          id="login-username"
          label={t('admin.login.username')}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          maxLength={150}
          required
        />
        <Field
          id="login-password"
          label={t('admin.login.password')}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          maxLength={128}
          required
        />

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <Button type="submit" disabled={isSending || !username.trim() || !password}>
          {isSending ? t('admin.login.sending') : t('admin.login.submit')}
        </Button>
        <Link to="/" className={styles.back}>
          {t('admin.login.back')}
        </Link>
      </form>
    </main>
  )
}
