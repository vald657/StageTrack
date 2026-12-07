import { ArrowLeft, MailCheck, RotateCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useI18n } from '../context/I18nContext'
import { api, errorMessage } from '../lib/api'
import { Button, ErrorBox, Field } from './ui'

/**
 * Deuxième étape de la connexion : code à 6 chiffres reçu par e-mail.
 * onDone(user) après succès, onCancel() pour revenir au mot de passe.
 */
export default function TwoFactorStep({ initial, onDone, onCancel }) {
  const { tr } = useI18n()
  const { verifyCode } = useAuth()
  const [state, setState] = useState(initial)
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(initial.resend_after)
  const [info, setInfo] = useState(null)

  // Compte à rebours avant de pouvoir redemander un code.
  useEffect(() => {
    if (wait <= 0) return undefined
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const submit = async (e) => {
    e?.preventDefault()
    if (code.length !== 6) return
    setBusy(true); setError(null); setInfo(null)
    try {
      onDone(await verifyCode(state.challenge, code))
    } catch (err) {
      if (err?.response?.data?.restart) { onCancel(errorMessage(err)); return }
      setError(errorMessage(err)); setCode('')
    } finally { setBusy(false) }
  }

  const resend = async () => {
    setError(null); setInfo(null)
    try {
      const { data } = await api.post('/auth/two-factor/resend', { challenge: state.challenge })
      setState(data); setWait(data.resend_after); setCode('')
      setInfo(tr('Nouveau code envoyé. Seul le dernier code reçu est valable.', 'New code sent. Only the latest code is valid.'))
    } catch (err) {
      if (err?.response?.data?.restart) { onCancel(errorMessage(err)); return }
      setError(errorMessage(err))
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      <div className="flex gap-3 rounded-xl bg-primary-soft/50 p-4 text-sm">
        <MailCheck className="size-5 shrink-0 text-primary" />
        <span>{tr('Pour protéger votre compte, nous avons envoyé un code à 6 chiffres à', 'To protect your account, we sent a 6-digit code to')} <strong>{state.email}</strong>. {tr('Pensez à vérifier vos spams.', 'Check your spam folder too.')}</span>
      </div>
      <Field label={tr('Code de connexion', 'Sign-in code')}>
        <input className="input text-center font-mono text-2xl tracking-[0.5em]" value={code} autoFocus required
          inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••"
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      </Field>
      <ErrorBox>{error}</ErrorBox>
      {info && <p className="text-sm text-primary">{info}</p>}
      <Button type="submit" size="lg" className="w-full" loading={busy} disabled={code.length !== 6}>{tr('Valider', 'Verify')}</Button>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button type="button" onClick={() => onCancel()} className="inline-flex items-center gap-1 text-ink-soft hover:text-primary"><ArrowLeft className="size-4" />{tr('Changer de compte', 'Use another account')}</button>
        <button type="button" onClick={resend} disabled={wait > 0} className="inline-flex items-center gap-1 font-medium text-primary disabled:text-outline">
          <RotateCw className="size-4" />{wait > 0 ? tr(`Renvoyer le code (${wait} s)`, `Resend code (${wait}s)`) : tr('Renvoyer le code', 'Resend code')}
        </button>
      </div>
    </form>
  )
}
