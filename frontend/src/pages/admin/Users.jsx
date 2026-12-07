import { Ban, CheckCircle2, Search, Users } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Avatar, Badge, Button, Card, Empty, PageHeader, Pagination, Spinner, StatusBadge } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage } from '../../lib/api'
import { date } from '../../lib/format'
import { label, ROLES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

export default function AdminUsers() {
  const { user: me } = useAuth()
  const { tr, lang } = useI18n()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const filters = { role: params.get('role') ?? '', status: params.get('status') ?? '', q: params.get('q') ?? '', page: params.get('page') ?? 1 }
  const { data, loading, reload } = useFetch('/admin/users', { params: Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) })

  const update = (patch) => {
    const next = { ...filters, page: '', ...patch }
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)))
  }

  const setStatus = async (u, status) => {
    let motif = null
    if (status === 'suspended') {
      motif = prompt(tr(`Motif de la suspension de ${u.name} :`, `Reason for suspending ${u.name}:`))
      if (!motif) return
    }
    try {
      await api.patch(`/admin/users/${u.id}/status`, { status, motif })
      toast.success(status === 'active' ? (u.status === 'pending' ? tr('Entreprise validée.', 'Company approved.') : tr('Compte réactivé.', 'Account reactivated.')) : tr('Compte suspendu.', 'Account suspended.'))
      reload()
    } catch (e) { toast.error(errorMessage(e)) }
  }

  return (
    <>
      <PageHeader eyebrow={tr('Administration', 'Administration')} title={tr('Comptes', 'Accounts')}>
        {tr('Validez les entreprises et suspendez les comptes en cas d’abus.', 'Approve companies and suspend abusive accounts.')}
      </PageHeader>
      <Card className="mb-5 flex flex-col gap-3 p-4 md:flex-row">
        <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); update({ q }) }}>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-outline" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr('Nom, e-mail ou entreprise…', 'Name, email or company…')} />
        </form>
        <select className="input md:w-48" value={filters.role} onChange={(e) => update({ role: e.target.value })} aria-label={tr('Rôle', 'Role')}>
          <option value="">{tr('Tous les rôles', 'All roles')}</option>
          {Object.keys(ROLES).map((r) => <option key={r} value={r}>{label(ROLES, r, lang)}</option>)}
        </select>
        <select className="input md:w-48" value={filters.status} onChange={(e) => update({ status: e.target.value })} aria-label={tr('Statut', 'Status')}>
          <option value="">{tr('Tous les statuts', 'All statuses')}</option>
          <option value="pending">{tr('En attente', 'Pending')}</option>
          <option value="active">{tr('Actifs', 'Active')}</option>
          <option value="suspended">{tr('Suspendus', 'Suspended')}</option>
        </select>
      </Card>

      {loading ? <Spinner /> : !data?.data.length ? (
        <Card><Empty icon={Users} title={tr('Aucun compte', 'No accounts')} /></Card>
      ) : (
        <>
          <Card className="divide-y divide-outline-soft">
            {data.data.map((u) => (
              <div key={u.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
                <Avatar name={u.company?.raison_sociale ?? u.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{u.company?.raison_sociale ?? u.name}</p>
                    <Badge>{label(ROLES, u.role, lang)}</Badge>
                    <StatusBadge status={u.status} />
                  </div>
                  <p className="truncate text-sm text-ink-soft">
                    {u.company ? `${u.name} · ` : ''}{u.email}
                    {u.company && [u.company.secteur, u.company.ville].filter(Boolean).map((x) => ` · ${x}`).join('')}
                    {u.student_profile && [u.student_profile.filiere, u.student_profile.niveau].filter(Boolean).map((x) => ` · ${x}`).join('')}
                  </p>
                  <p className="text-xs text-outline">{tr('Inscrit le', 'Joined')} {date(u.created_at, lang)}</p>
                </div>
                {u.id !== me.id && u.role !== 'admin' && (
                  <div className="flex gap-2">
                    {u.status !== 'active' && <Button size="sm" icon={CheckCircle2} onClick={() => setStatus(u, 'active')}>{u.status === 'pending' ? tr('Valider', 'Approve') : tr('Réactiver', 'Reactivate')}</Button>}
                    {u.status !== 'suspended' && <Button size="sm" variant="danger-ghost" icon={Ban} onClick={() => setStatus(u, 'suspended')}>{tr('Suspendre', 'Suspend')}</Button>}
                  </div>
                )}
              </div>
            ))}
          </Card>
          <Pagination meta={data} onPage={(page) => update({ ...filters, page })} />
        </>
      )}
    </>
  )
}
