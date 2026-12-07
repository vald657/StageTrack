import { Check, ChevronDown, ChevronUp, Flag, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { Badge, Button, Card, Empty, Field, Modal, PageHeader, Pagination, Spinner, StatusBadge, Tabs } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage } from '../../lib/api'
import { date, money } from '../../lib/format'
import { label, MODES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

/** Modération des offres avant publication. */
export default function AdminModeration() {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const [statut, setStatut] = useState('en_attente')
  const [page, setPage] = useState(1)
  const { data, loading, reload } = useFetch('/admin/offers', { params: { statut, page } })
  const [open, setOpen] = useState(null)
  const [refusing, setRefusing] = useState(null)
  const [motif, setMotif] = useState('')
  const [busy, setBusy] = useState(null)

  const moderate = async (offer, decision) => {
    setBusy(`${offer.id}-${decision}`)
    try {
      await api.patch(`/admin/offers/${offer.id}/moderate`, { decision, motif: decision === 'refuser' ? motif : null })
      toast.success(decision === 'approuver' ? tr('Offre publiée.', 'Offer published.') : tr('Offre refusée.', 'Offer rejected.'))
      setRefusing(null); setMotif(''); reload()
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(null) }
  }

  return (
    <>
      <PageHeader eyebrow={tr('Administration', 'Administration')} title={tr('Modération des offres', 'Offer moderation')}>
        {tr('Vérifiez chaque offre avant sa mise en ligne. Une offre approuvée déclenche les alertes des étudiants.', 'Check each offer before it goes live. Approving triggers student alerts.')}
      </PageHeader>
      <div className="mb-5">
        <Tabs value={statut} onChange={(v) => { setStatut(v); setPage(1) }} tabs={[
          { value: 'en_attente', label: tr('À modérer', 'To moderate') },
          { value: 'publiee', label: tr('Publiées', 'Published') },
          { value: 'refusee', label: tr('Refusées', 'Rejected') },
          { value: 'cloturee', label: tr('Clôturées', 'Closed') },
        ]} />
      </div>
      {loading ? <Spinner /> : !data?.data.length ? (
        <Card><Empty icon={ShieldCheck} title={tr('Rien à traiter', 'Nothing to process')} /></Card>
      ) : (
        <>
          <div className="space-y-4">
            {data.data.map((o) => (
              <Card key={o.id} className="p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{o.titre}</p>
                      <StatusBadge status={o.statut} />
                      {o.flags_count > 0 && <Badge color="red"><Flag className="size-3" />{o.flags_count}</Badge>}
                    </div>
                    <p className="text-sm text-ink-soft">{o.company.raison_sociale} · {o.domaine} · {o.ville} · {label(MODES, o.mode, lang)} · {o.duree_mois} {tr('mois', 'months')} · {o.indemnite ? money(o.indemnite, lang) : tr('non rémunéré', 'unpaid')}</p>
                    <p className="text-xs text-outline">{tr('Modifiée le', 'Updated')} {date(o.updated_at, lang)} · {tr('limite', 'deadline')} {date(o.date_limite, lang)}</p>
                    {o.moderation_note && <p className="mt-1 text-sm text-secondary">{o.moderation_note}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="ghost" icon={open === o.id ? ChevronUp : ChevronDown} onClick={() => setOpen(open === o.id ? null : o.id)}>{tr('Détails', 'Details')}</Button>
                    {o.statut === 'en_attente' && <>
                      <Button size="sm" variant="danger-ghost" icon={X} onClick={() => setRefusing(o)}>{tr('Refuser', 'Reject')}</Button>
                      <Button size="sm" icon={Check} loading={busy === `${o.id}-approuver`} onClick={() => moderate(o, 'approuver')}>{tr('Approuver', 'Approve')}</Button>
                    </>}
                  </div>
                </div>
                {open === o.id && (
                  <div className="mt-4 border-t border-outline-soft pt-4 text-sm">
                    <p className="whitespace-pre-line">{o.description}</p>
                    {o.competences?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{o.competences.map((c) => <Badge key={c} color="green">{c}</Badge>)}</div>}
                    {o.filieres?.length > 0 && <p className="mt-2 text-ink-soft">{tr('Filières', 'Fields')} : {o.filieres.join(', ')}</p>}
                  </div>
                )}
              </Card>
            ))}
          </div>
          <Pagination meta={data} onPage={setPage} />
        </>
      )}

      <Modal open={Boolean(refusing)} onClose={() => setRefusing(null)} title={tr('Refuser l’offre', 'Reject offer')}
        footer={<><Button variant="secondary" onClick={() => setRefusing(null)}>{tr('Annuler', 'Cancel')}</Button><Button variant="danger" disabled={!motif.trim()} loading={busy === `${refusing?.id}-refuser`} onClick={() => moderate(refusing, 'refuser')}>{tr('Refuser', 'Reject')}</Button></>}>
        <p className="mb-3 text-sm text-ink-soft">{refusing?.titre} — {refusing?.company.raison_sociale}</p>
        <Field label={tr('Motif (transmis à l’entreprise)', 'Reason (sent to the company)')}><textarea className="input min-h-24" value={motif} onChange={(e) => setMotif(e.target.value)} /></Field>
      </Modal>
    </>
  )
}
