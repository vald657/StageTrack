import { Building2, Check, Eye, EyeOff, GraduationCap, LogIn, QrCode, ShieldCheck, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import TwoFactorStep from '../../components/TwoFactorStep'
import { Button, Card, ErrorBox, Field } from '../../components/ui'
import { homeFor, useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { errorMessage, fieldErrors } from '../../lib/api'

const NIVEAUX = ['BTS / DUT', 'Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2', 'Ingénieur']

export default function Auth({ mode }) {
  const { tr } = useI18n()
  const { login, register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const isLogin = mode === 'login'

  const [role, setRole] = useState('student')
  const [form, setForm] = useState({ email: '', password: '', password_confirmation: '', name: '', phone: '', filiere: '', niveau: 'Licence 3', ville: '', raison_sociale: '', secteur: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [twoFactor, setTwoFactor] = useState(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null); setErrors({})
    try {
      const user = isLogin ? await login(form.email, form.password) : await register({ ...form, role })
      if (user?.twoFactor) { setTwoFactor(user.twoFactor); return }
      if (!isLogin && user.role === 'company') toast.success(tr('Compte créé. Un administrateur doit le valider avant que vous puissiez publier.', 'Account created. An administrator must approve it before you can publish.'))
      navigate(location.state?.from ?? homeFor(user), { replace: true })
    } catch (err) {
      setErrors(fieldErrors(err))
      setError(errorMessage(err))
    } finally { setBusy(false) }
  }

  const finish = (user) => navigate(location.state?.from ?? homeFor(user), { replace: true })
  const cancelTwoFactor = (message) => {
    setTwoFactor(null); setForm((f) => ({ ...f, password: '' })); setError(message ?? null)
  }

  const pwdChecks = [
    [form.password.length >= 8, tr('8 caractères', '8 characters')],
    [/[a-zA-Z]/.test(form.password), tr('1 lettre', '1 letter')],
    [/\d/.test(form.password), tr('1 chiffre', '1 number')],
  ]

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:py-16">
      <div className="hidden lg:block">
        <p className="eyebrow">StageTrack</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight">
          {tr('Accélérez votre insertion professionnelle.', 'Kick-start your professional career.')}
        </h1>
        <p className="mt-4 text-lg text-ink-soft">{tr('Un seul espace pour les offres, les candidatures, le suivi hebdomadaire et l’attestation finale.', 'One place for offers, applications, weekly follow-up and the final certificate.')}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Card className="p-5"><QrCode className="size-6 text-primary" /><p className="mt-3 font-semibold">{tr('Attestation QR', 'QR certificate')}</p><p className="mt-1 text-sm text-ink-soft">{tr('Vérifiable instantanément par tout employeur.', 'Instantly verifiable by any employer.')}</p></Card>
          <Card className="p-5"><ShieldCheck className="size-6 text-primary" /><p className="mt-3 font-semibold">{tr('Entreprises vérifiées', 'Verified companies')}</p><p className="mt-1 text-sm text-ink-soft">{tr('Chaque entreprise et chaque offre est validée par un administrateur.', 'Every company and offer is reviewed by an administrator.')}</p></Card>
        </div>
      </div>

      <Card className="p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">{isLogin ? tr('Bon retour parmi nous', 'Welcome back') : tr('Créer votre compte', 'Create your account')}</h2>
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-surface-mid p-1 text-sm font-medium">
          <Link to="/inscription" className={`flex items-center justify-center gap-2 rounded-lg py-2 ${!isLogin ? 'bg-white text-primary shadow-sm' : 'text-ink-soft'}`}><UserPlus className="size-4" />{tr('Créer un compte', 'Sign up')}</Link>
          <Link to="/connexion" state={location.state} className={`flex items-center justify-center gap-2 rounded-lg py-2 ${isLogin ? 'bg-white text-primary shadow-sm' : 'text-ink-soft'}`}><LogIn className="size-4" />{tr('Connexion', 'Sign in')}</Link>
        </div>

        {isLogin && twoFactor ? <TwoFactorStep initial={twoFactor} onDone={finish} onCancel={cancelTwoFactor} /> : (
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          {!isLogin && (
            <fieldset>
              <legend className="label">{tr('Vous êtes', 'You are')}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {[['student', GraduationCap, tr('Étudiant / Stagiaire', 'Student / Intern'), tr('Je cherche un stage et veux une attestation vérifiable.', 'I’m looking for an internship.')],
                  ['company', Building2, tr('Entreprise / Organisation', 'Company / Organisation'), tr('Je recrute et j’encadre des stagiaires.', 'I recruit and supervise interns.')]].map(([value, Icon, title, text]) => (
                  <button type="button" key={value} onClick={() => setRole(value)} aria-pressed={role === value}
                    className={`relative rounded-xl border-2 p-4 text-left transition ${role === value ? 'border-primary bg-primary-soft/40' : 'border-outline-soft hover:border-outline'}`}>
                    {role === value && <Check className="absolute right-3 top-3 size-4 text-primary" />}
                    <Icon className="size-6 text-primary" />
                    <span className="mt-2 block font-semibold">{title}</span>
                    <span className="mt-1 block text-xs text-ink-soft">{text}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {!isLogin && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={role === 'company' ? tr('Nom du responsable', 'Contact name') : tr('Nom complet', 'Full name')} error={errors.name}><input className="input" value={form.name} onChange={set('name')} autoComplete="name" required /></Field>
              <Field label={tr('Téléphone', 'Phone')} error={errors.phone}><input className="input" value={form.phone} onChange={set('phone')} placeholder="+237 6XX XX XX XX" autoComplete="tel" /></Field>
            </div>
          )}

          <Field label={tr('Adresse e-mail', 'Email address')} error={errors.email}><input type="email" className="input" value={form.email} onChange={set('email')} autoComplete="email" required /></Field>

          {!isLogin && role === 'company' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={tr('Raison sociale', 'Company name')} error={errors.raison_sociale}><input className="input" value={form.raison_sociale} onChange={set('raison_sociale')} required /></Field>
              <Field label={tr('Secteur', 'Sector')}><input className="input" value={form.secteur} onChange={set('secteur')} placeholder={tr('Informatique, BTP…', 'IT, construction…')} /></Field>
            </div>
          )}
          {!isLogin && role === 'student' && (
            <div className="grid gap-4 rounded-xl bg-surface-low p-4 sm:grid-cols-3">
              <Field label={tr('Filière', 'Field of study')} error={errors.filiere}><input className="input bg-white" value={form.filiere} onChange={set('filiere')} placeholder="Génie Informatique" /></Field>
              <Field label={tr('Niveau', 'Level')}><select className="input bg-white" value={form.niveau} onChange={set('niveau')}>{NIVEAUX.map((n) => <option key={n}>{n}</option>)}</select></Field>
              <Field label={tr('Ville', 'City')}><input className="input bg-white" value={form.ville} onChange={set('ville')} placeholder="Douala" /></Field>
            </div>
          )}

          <div className={isLogin ? '' : 'grid gap-4 sm:grid-cols-2'}>
            <Field label={tr('Mot de passe', 'Password')} error={errors.password}>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} className="input pr-10" value={form.password} onChange={set('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} required />
                <button type="button" onClick={() => setShowPwd((s) => !s)} className="absolute right-3 top-2.5 text-outline" aria-label={tr('Afficher le mot de passe', 'Show password')}>{showPwd ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
              </div>
            </Field>
            {isLogin && <p className="mt-1.5 text-right text-sm"><Link to="/mot-de-passe-oublie" className="font-medium text-primary">{tr('Mot de passe oublié ?', 'Forgot password?')}</Link></p>}
            {!isLogin && <Field label={tr('Confirmer', 'Confirm')}><input type={showPwd ? 'text' : 'password'} className="input" value={form.password_confirmation} onChange={set('password_confirmation')} autoComplete="new-password" required /></Field>}
          </div>
          {!isLogin && (
            <ul className="flex flex-wrap gap-3 text-xs">
              {pwdChecks.map(([ok, t]) => <li key={t} className={`flex items-center gap-1 ${ok ? 'text-primary' : 'text-outline'}`}><Check className="size-3.5" />{t}</li>)}
            </ul>
          )}

          {Object.keys(errors).length === 0 && <ErrorBox>{error}</ErrorBox>}

          <Button type="submit" size="lg" className="w-full" loading={busy}>
            {isLogin ? tr('Se connecter', 'Sign in') : tr('Créer mon compte', 'Create my account')}
          </Button>
          <p className="text-center text-sm text-ink-soft">
            {isLogin ? <>{tr('Pas encore de compte ?', 'No account yet?')} <Link to="/inscription" className="font-medium text-primary">{tr('Inscrivez-vous', 'Sign up')}</Link></>
              : <>{tr('Déjà inscrit ?', 'Already registered?')} <Link to="/connexion" className="font-medium text-primary">{tr('Connectez-vous', 'Sign in')}</Link></>}
          </p>
        </form>
        )}
      </Card>
    </div>
  )
}
