// LoginPage.jsx — Connexion au back-office (/admin/login).
// Pas de maquette : carte en verre centrée, logo, deux champs, un bouton.
// Après la connexion, on revient à la page demandée (ou à l'accueil du back-office).
// Après 5 échecs, le bouton est bloqué 60 s (simple confort : le vrai blocage est fait par Django).
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import Field from '../../components/ui/Field.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { useCooldown } from '../../hooks/useCooldown.js'
import { useForm } from '../../hooks/useForm.js'
import { getSite } from '../../services/publicService.js'
import { LIMITS, clean, validatePassword, validateUsername } from '../../utils/validators.js'
import styles from './LoginPage.module.css'

const RULES = { username: validateUsername, password: validatePassword }
const MAX_FAILURES = 5
const LOCK_SECONDS = 60

export default function LoginPage() {
  const { t } = useLanguage()
  const { user, login } = useAuth()
  // Le logo vient des contenus publics du site (lisibles sans connexion)
  const { data: site } = useApi(getSite)
  const navigate = useNavigate()
  const location = useLocation()
  const form = useForm({ username: '', password: '' }, RULES, LIMITS)
  const lock = useCooldown()
  const [failures, setFailures] = useState(0)
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)

  // Page à ouvrir après la connexion (retenue par ProtectedRoute)
  const nextPage = location.state?.from ?? '/admin'

  // Déjà connecté : pas besoin de cette page
  if (user) return <Navigate to={nextPage} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (isSending || lock.secondsLeft > 0 || form.validate().length > 0) return
    setIsSending(true)
    try {
      await login(clean(form.values.username), form.values.password)
      navigate(nextPage, { replace: true })
    } catch (apiError) {
      // Message volontairement vague : on ne dit pas lequel des deux champs est faux
      const isRefused = apiError.status === 400 || apiError.status === 401
      setError(isRefused ? t('admin.login.error') : t(apiError.message))
      if (isRefused) countFailure()
      setIsSending(false)
    }
  }

  // Un échec de plus ; au 5e, le bouton est bloqué 60 s et le compte repart de zéro
  function countFailure() {
    if (failures + 1 < MAX_FAILURES) {
      setFailures(failures + 1)
      return
    }
    setFailures(0)
    lock.start(LOCK_SECONDS)
  }

  return (
    <main id="contenu" className={styles.page}>
      <div aria-hidden="true" className={`${styles.shape} ${styles.sun}`} />
      <div aria-hidden="true" className={`${styles.shape} ${styles.circle}`} />

      <form ref={form.ref} className={`glass glass--strong ${styles.card}`} onSubmit={handleSubmit} noValidate>
        <div className={styles.brand}>
          {site?.logo && <img src={site.logo} alt="No Stress events" className={styles.logo} />}
          <span className={styles.space}>{t('admin.space')}</span>
        </div>
        <h1 className={styles.title}>{t('admin.login.title')}</h1>

        <Field
          id="login-username"
          label={t('admin.login.username')}
          autoComplete="username"
          {...form.bind('username')}
        />
        <Field
          id="login-password"
          label={t('admin.login.password')}
          type="password"
          autoComplete="current-password"
          {...form.bind('password')}
        />

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <Button type="submit" disabled={isSending || lock.secondsLeft > 0}>
          {isSending
            ? t('admin.login.sending')
            : lock.secondsLeft > 0
              ? t('admin.login.wait', { seconds: lock.secondsLeft })
              : t('admin.login.submit')}
        </Button>
        <Link to="/" className={styles.back}>
          {t('admin.login.back')}
        </Link>
      </form>
    </main>
  )
}
