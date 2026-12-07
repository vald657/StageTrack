import { History } from 'lucide-react'
import { useState } from 'react'
import { Badge, Card, Empty, PageHeader, Pagination, Spinner } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { dateTime } from '../../lib/format'
import { label, ROLES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

const PREFIXES = ['', 'offer', 'user', 'application', 'flag', 'certificate']
const COLOR = { offer: 'blue', user: 'violet', application: 'amber', flag: 'red', certificate: 'green' }

/** Fonctionnalité 9 : journal d'audit des actions sensibles. */
export default function AdminAudit() {
  const { tr, lang } = useI18n()
  const [action, setAction] = useState('')
  const [page, setPage] = useState(1)
  const { data, loading } = useFetch('/admin/audit-logs', { params: { action: action || undefined, page } })

  return (
    <>
      <PageHeader eyebrow={tr('Administration', 'Administration')} title={tr('Journal d’audit', 'Audit log')}
        actions={
          <select className="input w-56" value={action} onChange={(e) => { setAction(e.target.value); setPage(1) }} aria-label={tr('Type d’action', 'Action type')}>
            {PREFIXES.map((p) => <option key={p} value={p}>{p || tr('Toutes les actions', 'All actions')}</option>)}
          </select>
        }>
        {tr('Qui a fait quoi, et quand : modération, comptes, attestations…', 'Who did what and when: moderation, accounts, certificates…')}
      </PageHeader>
      {loading ? <Spinner /> : !data?.data.length ? (
        <Card><Empty icon={History} title={tr('Journal vide', 'Empty log')} /></Card>
      ) : (
        <>
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-outline-soft text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-semibold">{tr('Date', 'Date')}</th>
                  <th className="px-4 py-3 font-semibold">{tr('Auteur', 'Actor')}</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">{tr('Objet', 'Subject')}</th>
                  <th className="px-4 py-3 font-semibold">{tr('Détails', 'Details')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-soft">
                {data.data.map((l) => (
                  <tr key={l.id} className="align-top">
                    <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{dateTime(l.created_at, lang)}</td>
                    <td className="px-4 py-3">{l.user ? <>{l.user.name}<span className="block text-xs text-outline">{label(ROLES, l.user.role, lang)}</span></> : <span className="text-outline">{tr('Système', 'System')}</span>}</td>
                    <td className="px-4 py-3"><Badge color={COLOR[l.action.split('.')[0]] ?? 'gray'}>{l.action}</Badge></td>
                    <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{l.subject_type ? `${l.subject_type} #${l.subject_id}` : '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-soft">{l.details && Object.keys(l.details).length ? Object.entries(l.details).map(([k, v]) => <span key={k} className="block">{k}: {typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={data} onPage={setPage} />
        </>
      )}
    </>
  )
}
