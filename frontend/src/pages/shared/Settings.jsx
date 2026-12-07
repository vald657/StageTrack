import { KeyRound, Save } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Field, PageHeader } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage, fieldErrors } from '../../lib/api'
import { label, ROLES } from '../../lib/labels'

export default function Settings() {
  const { user, setUser } = useAuth()
  const { tr, lang, setLang } = useI18n()
  const toast = useToast()
  const [info, setInfo] = useState({ name: user.name, phone: user.phone ?? '', locale: user.locale ?? lang })
  const [pwd, setPwd] = useState({ current_password: '', password: '', password_confirmation: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(null)

  const send = async (kind, payload, after) => {
    setBusy(kind); setErrors({})
    try {
      const { data } = await api.patch('/auth/me', payload)
      setUser(data)
      after?.(data)
      toast.success(tr('Modifications enregistrées.', 'Changes saved.'))
    } catch (e) { setErrors(fieldErrors(e)); toast.error(errorMessage(e)) } finally { setBusy(null) }
  }

  return (
    <>
      <PageHeader eyebrow={label(ROLES, user.role, lang)} title={tr('Paramètres du compte', 'Account settings')} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-semibold">{tr('Informations', 'Details')}</h2>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); send('info', info, (d) => setLang(d.locale)) }}>
            <Field label={tr('Nom complet', 'Full name')} error={errors.name}><input className="input" required value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} /></Field>
            <Field label="E-mail" hint={tr('L’adresse e-mail ne peut pas être modifiée.', 'Email cannot be changed.')}><input className="input bg-surface-low" value={user.email} disabled /></Field>
            <Field label={tr('Téléphone', 'Phone')} error={errors.phone}><input className="input" value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} placeholder="+237 6…" /></Field>
            <Field label={tr('Langue des e-mails et de l’interface', 'Email & interface language')} error={errors.locale}>
              <select className="input" value={info.locale} onChange={(e) => setInfo({ ...info, locale: e.target.value })}>
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </Field>
            <Button type="submit" icon={Save} loading={busy === 'info'}>{tr('Enregistrer', 'Save')}</Button>
          </form>
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 font-semibold">{tr('Mot de passe', 'Password')}</h2>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); send('pwd', pwd, () => setPwd({ current_password: '', password: '', password_confirmation: '' })) }}>
            <Field label={tr('Mot de passe actuel', 'Current password')} error={errors.current_password}><input type="password" className="input" required autoComplete="current-password" value={pwd.current_password} onChange={(e) => setPwd({ ...pwd, current_password: e.target.value })} /></Field>
            <Field label={tr('Nouveau mot de passe', 'New password')} error={errors.password} hint={tr('8 caractères minimum, lettres et chiffres.', 'At least 8 characters, letters and numbers.')}><input type="password" className="input" required autoComplete="new-password" value={pwd.password} onChange={(e) => setPwd({ ...pwd, password: e.target.value })} /></Field>
            <Field label={tr('Confirmation', 'Confirm')}><input type="password" className="input" required autoComplete="new-password" value={pwd.password_confirmation} onChange={(e) => setPwd({ ...pwd, password_confirmation: e.target.value })} /></Field>
            <Button type="submit" icon={KeyRound} loading={busy === 'pwd'}>{tr('Changer le mot de passe', 'Change password')}</Button>
          </form>
        </Card>
      </div>
    </>
  )
}
