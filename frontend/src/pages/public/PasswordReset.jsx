import { ArrowLeft, Eye, EyeOff, KeyRound, MailCheck, RotateCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card, ErrorBox, Field } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage, fieldErrors } from '../../lib/api'

const RESEND_DELAY = 60 // secondes, comme auth.passwords.users.throttle côté Laravel

function Shell({ title, text, children }) {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <Card className="p-6 sm:p-8">
        <KeyRound className="size-8 text-primary" />
        <h1 className="mt-4 text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-ink-soft">{text}</p>
        {children}
      </Card>
    </div>
  )
}

/** Étape 1 : demander le lien par e-mail. */
export function ForgotPassword() {
  const { tr } = useI18n()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(null)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(0)

  // Délai d'une minute avant de pouvoir redemander un lien (le serveur applique le même).
  useEffect(() => {
    if (wait <= 0) return undefined
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const submit = async (e) => {
    e?.preventDefault()
    if (wait > 0) return
    setBusy(true); setError(null); setErrors({})
    try {
      setSent((await api.post('/auth/forgot-password', { email })).data.message)
      setWait(RESEND_DELAY)
    } catch (err) {
      setErrors(fieldErrors(err)); setError(errorMessage(err))
    } finally { setBusy(false) }
  }

  return (
    <Shell title={tr('Mot de passe oublié', 'Forgot password')}
      text={tr('Indiquez l’adresse de votre compte : nous vous enverrons un lien pour choisir un nouveau mot de passe.', 'Enter your account email: we will send you a link to choose a new password.')}>
      {sent ? (
        <div className="mt-6 space-y-4">
          <div className="flex gap-3 rounded-xl bg-primary-soft/50 p-4 text-sm"><MailCheck className="size-5 shrink-0 text-primary" /><span>{sent} {tr('Pensez à vérifier vos spams.', 'Check your spam folder too.')}</span></div>
          <ErrorBox>{error}</ErrorBox>
          <Button variant="secondary" className="w-full" icon={RotateCw} onClick={submit} loading={busy} disabled={wait > 0}>
            {wait > 0 ? tr(`Renvoyer le lien (${wait} s)`, `Resend the link (${wait}s)`) : tr('Renvoyer le lien', 'Resend the link')}
          </Button>
          <p className="text-center text-sm"><Link to="/connexion" className="inline-flex items-center gap-1 font-medium text-primary"><ArrowLeft className="size-4" />{tr('Retour à la connexion', 'Back to sign in')}</Link></p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <Field label={tr('Adresse e-mail', 'Email address')} error={errors.email}>
            <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus />
          </Field>
          {Object.keys(errors).length === 0 && <ErrorBox>{error}</ErrorBox>}
          <Button type="submit" size="lg" className="w-full" loading={busy}>{tr('Envoyer le lien', 'Send the link')}</Button>
          <p className="text-center text-sm"><Link to="/connexion" className="font-medium text-primary">{tr('Retour à la connexion', 'Back to sign in')}</Link></p>
        </form>
      )}
    </Shell>
  )
}

/** Étape 2 : page ouverte depuis le lien reçu (/reinitialiser?token=…&email=…). */
export function ResetPassword() {
  const { tr } = useI18n()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''
  const [form, setForm] = useState({ password: '', password_confirmation: '' })
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  if (!token || !email) {
    return (
      <Shell title={tr('Lien incomplet', 'Incomplete link')} text={tr('Ce lien de réinitialisation est incomplet. Ouvrez-le directement depuis l’e-mail reçu, ou faites une nouvelle demande.', 'This reset link is incomplete. Open it directly from the email, or request a new one.')}>
        <Button className="mt-6 w-full" to="/mot-de-passe-oublie">{tr('Nouvelle demande', 'New request')}</Button>
      </Shell>
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null); setErrors({})
    try {
      const { data } = await api.post('/auth/reset-password', { token, email, ...form })
      toast.success(data.message)
      navigate('/connexion', { replace: true })
    } catch (err) {
      setErrors(fieldErrors(err)); setError(errorMessage(err))
    } finally { setBusy(false) }
  }

  return (
    <Shell title={tr('Nouveau mot de passe', 'New password')} text={tr(`Compte : ${email}`, `Account: ${email}`)}>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <Field label={tr('Nouveau mot de passe', 'New password')} error={errors.password} hint={tr('8 caractères minimum, avec au moins 1 lettre et 1 chiffre.', 'At least 8 characters, with 1 letter and 1 number.')}>
          <div className="relative">
            <input type={show ? 'text' : 'password'} className="input pr-10" value={form.password} onChange={set('password')} autoComplete="new-password" required autoFocus />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-2.5 text-outline" aria-label={tr('Afficher le mot de passe', 'Show password')}>{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
          </div>
        </Field>
        <Field label={tr('Confirmer', 'Confirm')}>
          <input type={show ? 'text' : 'password'} className="input" value={form.password_confirmation} onChange={set('password_confirmation')} autoComplete="new-password" required />
        </Field>
        {Object.keys(errors).length === 0 && <ErrorBox>{error}</ErrorBox>}
        {error && !errors.password && <p className="text-sm"><Link to="/mot-de-passe-oublie" className="font-medium text-primary">{tr('Faire une nouvelle demande', 'Request a new link')}</Link></p>}
        <Button type="submit" size="lg" className="w-full" loading={busy}>{tr('Enregistrer le mot de passe', 'Save the password')}</Button>
      </form>
    </Shell>
  )
}
