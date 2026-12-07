import axios from 'axios'

export const TOKEN_KEY = 'stagetrack.token'
export const LANG_KEY = 'stagetrack.lang'

const storage = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch { /* stockage indisponible */ } },
}
export { storage }

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8010/api',
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = storage.get(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.headers['Accept-Language'] = storage.get(LANG_KEY) ?? 'fr'
  return config
})

// Jeton expiré ou compte suspendu : on prévient l'AuthContext.
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401 && storage.get(TOKEN_KEY)) {
      storage.set(TOKEN_KEY, null)
      window.dispatchEvent(new Event('stagetrack:logout'))
    }
    return Promise.reject(error)
  },
)

/** Message lisible depuis une erreur Laravel (validation ou abort). */
export function errorMessage(error, fallback = 'Une erreur est survenue.') {
  const data = error?.response?.data
  if (data?.errors) return Object.values(data.errors).flat()[0]
  return data?.message || error?.message || fallback
}

/** Erreurs de validation par champ : { email: "..." } */
export function fieldErrors(error) {
  const errors = error?.response?.data?.errors ?? {}
  return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v[0]]))
}

/** Téléchargement d'un fichier protégé (PDF, .ics, CV…). */
export async function download(url, filename) {
  const res = await api.get(url, { responseType: 'blob' })
  const href = URL.createObjectURL(res.data)
  const a = Object.assign(document.createElement('a'), { href, download: filename })
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 1000)
}
