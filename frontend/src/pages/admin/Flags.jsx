import { Flag } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, Empty, Field, Modal, PageHeader, Pagination, Spinner, StatusBadge, Tabs } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage } from '../../lib/api'
import { dateTime } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

const TYPES = { offer: ['Offre', 'Offer'], company: ['Entreprise', 'Company'], user: ['Compte', 'Account'] }

/** Cible lisible d'un signalement (offre, entreprise ou compte). */
function Target({ flag }) {
  const { tr, lang } = useI18n()
  const t = flag.flaggable
  const type = TYPES[flag.flaggable_type]?.[lang === 'en' ? 1 : 0] ?? flag.flaggable_type
  if (!t) return <span className="text-ink-soft">{type} #{flag.flaggable_id} ({tr('supprimé', 'deleted')})</span>
  const name = t.titre ?? t.raison_sociale ?? t.name
  const to = flag.flaggable_type === 'offer' ? `/offres/${t.id}` : flag.flaggable_type === 'company' ? `/entreprises/${t.id}` : null
  return <span><Badge>{type}</Badge> {to ? <Link to={to} className="font-medium text-primary hover:underline">{name}</Link> : <span className="font-medium">{name}</span>}</span>
}

export default function AdminFlags() {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const [statut, setStatut] = useState('ouvert')
  const [page, setPage] = useState(1)
  const { data, loading, reload } = useFetch('/admin/flags', { params: { statut, page } })
  const [handling, setHandling] = useState(null)
  const [form, setForm] = useState({ statut: 'fonde', resolution: '', sanction: 'aucune' })
  const [busy, setBusy] = useState(false)

  const openFlag = (f) => { setHandling(f); setForm({ statut: 'fonde', resolution: '', sanction: 'aucune' }) }
  const save = async () => {
    setBusy(true)
    try {
      await api.patch(`/admin/flags/${handling.id}`, form)
      toast.success(tr('Signalement traité.', 'Flag handled.'))
      setHandling(null); reload()
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  return (
    <>
      <PageHeader eyebrow={tr('Administration', 'Administration')} title={tr('Signalements', 'Flags')}>
        {tr('Signalements envoyés par les étudiants et les entreprises.', 'Reports sent by students and companies.')}
      </PageHeader>
      <div className="mb-5">
        <Tabs value={statut} onChange={(v) => { setStatut(v); setPage(1) }} tabs={[
          { value: 'ouvert', label: tr('Ouverts', 'Open') },
          { value: 'fonde', label: tr('Fondés', 'Upheld') },
          { value: 'rejete', label: tr('Rejetés', 'Dismissed') },
        ]} />
      </div>
      {loading ? <Spinner /> : !data?.data.length ? (
        <Card><Empty icon={Flag} title={tr('Aucun signalement', 'No flags')} /></Card>
      ) : (
        <>
          <Card className="divide-y divide-outline-soft">
            {data.data.map((f) => (
              <div key={f.id} className="flex flex-col gap-3 p-5 md:flex-row md:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><Target flag={f} /><StatusBadge status={f.statut} /></div>
                  <p className="mt-2 font-medium">{f.motif}</p>
                  {f.description && <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">{f.description}</p>}
                  <p className="mt-2 text-xs text-outline">{tr('Par', 'By')} {f.reporter?.name} ({f.reporter?.email}) · {dateTime(f.created_at, lang)}</p>
                  {f.resolution && <p className="mt-2 rounded-lg bg-surface-low p-2 text-sm">{f.resolution}</p>}
                </div>
                {f.statut === 'ouvert' && <Button size="sm" onClick={() => openFlag(f)}>{tr('Traiter', 'Handle')}</Button>}
              </div>
            ))}
          </Card>
          <Pagination meta={data} onPage={setPage} />
        </>
      )}

      <Modal open={Boolean(handling)} onClose={() => setHandling(null)} title={tr('Traiter le signalement', 'Handle flag')}
        footer={<><Button variant="secondary" onClick={() => setHandling(null)}>{tr('Annuler', 'Cancel')}</Button><Button loading={busy} variant={form.statut === 'fonde' && form.sanction !== 'aucune' ? 'danger' : 'primary'} onClick={save}>{tr('Valider', 'Confirm')}</Button></>}>
        {handling && <p className="mb-4 text-sm"><Target flag={handling} /> — {handling.motif}</p>}
        <div className="space-y-4">
          <Field label={tr('Décision', 'Decision')}>
            <select className="input" value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value })}>
              <option value="fonde">{tr('Fondé', 'Upheld')}</option>
              <option value="rejete">{tr('Rejeté', 'Dismissed')}</option>
            </select>
          </Field>
          {form.statut === 'fonde' && (
            <Field label={tr('Sanction', 'Sanction')}>
              <select className="input" value={form.sanction} onChange={(e) => setForm({ ...form, sanction: e.target.value })}>
                <option value="aucune">{tr('Aucune', 'None')}</option>
                {handling?.flaggable_type === 'offer' && <option value="cloturer_offre">{tr('Clôturer l’offre', 'Close the offer')}</option>}
                <option value="suspendre_compte">{tr('Suspendre le compte visé', 'Suspend the account')}</option>
              </select>
            </Field>
          )}
          <Field label={tr('Résolution (facultatif)', 'Resolution (optional)')}><textarea className="input min-h-20" value={form.resolution} onChange={(e) => setForm({ ...form, resolution: e.target.value })} /></Field>
        </div>
      </Modal>
    </>
  )
}
