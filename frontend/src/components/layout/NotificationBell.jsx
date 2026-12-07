import { Bell, CheckCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { api } from '../../lib/api'
import { timeAgo } from '../../lib/format'

export function NotificationBell() {
  const { user, setUser } = useAuth()
  const { tr, lang } = useI18n()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(null)
  const ref = useRef(null)
  const unread = user?.unread_notifications ?? 0

  useEffect(() => {
    if (!open) return
    api.get('/notifications').then(({ data }) => setItems(data.data)).catch(() => setItems([]))
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const setUnread = (n) => setUser((u) => ({ ...u, unread_notifications: n }))

  const openItem = async (n) => {
    if (!n.read_at) {
      const { data } = await api.post(`/notifications/${n.id}/read`)
      setUnread(data.non_lues)
    }
    setOpen(false)
    if (n.data.path) navigate(n.data.path)
  }

  const readAll = async () => {
    await api.post('/notifications/read-all')
    setUnread(0)
    setItems((list) => list?.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })))
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative rounded-lg p-2 text-ink-soft hover:bg-surface-mid hover:text-ink" aria-label={tr('Notifications', 'Notifications')}>
        <Bell className="size-5" />
        {unread > 0 && <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-secondary px-1 text-[10px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-outline-soft bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-outline-soft px-4 py-3">
            <span className="font-semibold">{tr('Notifications', 'Notifications')}</span>
            {unread > 0 && <button onClick={readAll} className="flex items-center gap-1 text-xs font-medium text-primary"><CheckCheck className="size-3.5" />{tr('Tout marquer lu', 'Mark all read')}</button>}
          </div>
          <ul className="max-h-96 divide-y divide-outline-soft overflow-y-auto">
            {items === null && <li className="px-4 py-6 text-center text-sm text-ink-soft">…</li>}
            {items?.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink-soft">{tr('Aucune notification.', 'No notifications.')}</li>}
            {items?.map((n) => (
              <li key={n.id}>
                <button onClick={() => openItem(n)} className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-surface-low ${n.read_at ? '' : 'bg-primary-soft/40'}`}>
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read_at ? 'bg-transparent' : 'bg-primary'}`} />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{n.data.title}</span>
                    <span className="line-clamp-2 block text-xs text-ink-soft">{n.data.body}</span>
                    <span className="mt-1 block text-[11px] text-outline">{timeAgo(n.created_at, lang)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
