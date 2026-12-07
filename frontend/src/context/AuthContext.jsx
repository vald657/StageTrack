import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, storage, TOKEN_KEY } from '../lib/api'
import { useI18n } from './I18nContext'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { setLang } = useI18n()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(storage.get(TOKEN_KEY)))

  const refresh = useCallback(async () => {
    if (!storage.get(TOKEN_KEY)) {
      setUser(null)
      return null
    }
    try {
      const { data } = await api.get('/auth/me')
      setUser(data)
      return data
    } catch {
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const onLogout = () => setUser(null)
    window.addEventListener('stagetrack:logout', onLogout)
    return () => window.removeEventListener('stagetrack:logout', onLogout)
  }, [refresh])

  const start = useCallback((data) => {
    storage.set(TOKEN_KEY, data.token)
    setUser(data.user)
    if (data.user?.locale) setLang(data.user.locale)
    return data.user
  }, [setLang])

  // Double authentification : sans jeton dans la réponse, on renvoie l'étape « code » au formulaire.
  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    return data.two_factor ? { twoFactor: data } : start(data)
  }, [start])
  const verifyCode = useCallback(async (challenge, code) => start((await api.post('/auth/two-factor/verify', { challenge, code })).data), [start])
  const register = useCallback(async (payload) => start((await api.post('/auth/register', payload)).data), [start])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } catch { /* jeton déjà invalide */ }
    storage.set(TOKEN_KEY, null)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, verifyCode, register, logout, refresh, setUser }), [user, loading, login, verifyCode, register, logout, refresh])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

/** Page d'accueil de chaque rôle après connexion. */
export const homeFor = (user) =>
  ({ student: '/etudiant', company: '/entreprise', admin: '/admin' })[user?.role] ?? '/'
