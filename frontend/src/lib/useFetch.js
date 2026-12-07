import { useCallback, useEffect, useRef, useState } from 'react'
import { api, errorMessage } from './api'

/**
 * Charge une ressource de l'API. Se recharge quand l'URL change.
 * const { data, loading, error, reload, setData } = useFetch('/offers', { params })
 */
export function useFetch(url, { params, enabled = true } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(url && enabled))
  const [error, setError] = useState(null)
  const key = JSON.stringify([url, params, enabled])
  const latest = useRef(0)

  const load = useCallback(async () => {
    if (!url || !enabled) return
    const id = ++latest.current
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(url, { params })
      if (id === latest.current) setData(res.data)
    } catch (e) {
      if (id === latest.current) setError(errorMessage(e))
    } finally {
      if (id === latest.current) setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => { load() }, [load])

  return { data, loading, error, reload: load, setData }
}
