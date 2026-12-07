import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LANG_KEY, storage } from '../lib/api'

/**
 * Fonctionnalité 12 : interface bilingue.
 * tr('Texte FR', 'English text') renvoie la version de la langue active.
 * La langue est aussi envoyée à l'API (en-tête Accept-Language) pour ses messages.
 */
const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => storage.get(LANG_KEY) ?? (navigator.language?.startsWith('en') ? 'en' : 'fr'))

  useEffect(() => {
    storage.set(LANG_KEY, lang)
    document.documentElement.lang = lang
  }, [lang])

  const tr = useCallback((fr, en) => (lang === 'en' ? (en ?? fr) : fr), [lang])
  const value = useMemo(() => ({ lang, setLang: setLangState, tr }), [lang, tr])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export const useI18n = () => useContext(I18nContext)
