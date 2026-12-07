import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { api } from '../../lib/api'

export function LangToggle() {
  const { lang, setLang } = useI18n()
  const { user, setUser } = useAuth()

  const change = (l) => {
    setLang(l)
    // La préférence du compte pilote aussi la langue des e-mails envoyés par l'API.
    if (user && user.locale !== l) api.patch('/auth/me', { locale: l }).then(({ data }) => setUser(data)).catch(() => {})
  }

  return (
    <div className="flex rounded-lg bg-surface-mid p-0.5 text-xs font-semibold" role="group" aria-label="Langue / Language">
      {['fr', 'en'].map((l) => (
        <button key={l} onClick={() => change(l)} aria-pressed={lang === l}
          className={`rounded-md px-2 py-1 uppercase transition ${lang === l ? 'bg-primary text-white' : 'text-ink-soft hover:text-ink'}`}>{l}</button>
      ))}
    </div>
  )
}
