import { Briefcase, Eye, Lock, Pencil, Plus, Send, Trash2, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, Empty, ErrorBox, PageHeader, Pagination, Spinner, StatusBadge, Tabs } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage } from '../../lib/api'
import { date } from '../../lib/format'
import { label, MODES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

export default function CompanyOffers() {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const [statut, setStatut] = useState('')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch('/company/offers', { params: { statut: statut || undefined, page } })

  const act = async (fn, msg) => {
    try { await fn(); toast.success(msg); reload() } catch (e) { toast.error(errorMessage(e)) }
  }
  const submit = (o) => act(() => api.post(`/company/offers/${o.id}/submit`), tr('Offre envoyée en modération.', 'Offer sent for review.'))
  const close = (o) => confirm(tr('Clôturer cette offre ? Elle ne recevra plus de candidatures.', 'Close this offer?')) && act(() => api.post(`/company/offers/${o.id}/close`), tr('Offre clôturée.', 'Offer closed.'))
  const remove = (o) => confirm(tr('Supprimer ce brouillon ?', 'Delete this draft?')) && act(() => api.delete(`/company/offers/${o.id}`), tr('Offre supprimée.', 'Offer deleted.'))

  return (
    <>
      <PageHeader eyebrow={tr('Recrutement', 'Recruiting')} title={tr('Mes offres de stage', 'My internship offers')}
        actions={<Button to="/entreprise/offres/nouvelle" icon={Plus}>{tr('Nouvelle offre', 'New offer')}</Button>}>
        {tr('Une offre est publiée après validation par l’administrateur. Toute modification la renvoie en brouillon.', 'An offer goes live once approved by an administrator. Any edit sends it back to draft.')}
      </PageHeader>
      <div className="mb-5">
        <Tabs value={statut} onChange={(v) => { setStatut(v); setPage(1) }} tabs={[
          { value: '', label: tr('Toutes', 'All') },
          { value: 'publiee', label: tr('Publiées', 'Published') },
          { value: 'en_attente', label: tr('En modération', 'Under review') },
          { value: 'brouillon', label: tr('Brouillons', 'Drafts') },
          { value: 'refusee', label: tr('Refusées', 'Rejected') },
          { value: 'cloturee', label: tr('Clôturées', 'Closed') },
        ]} />
      </div>
      <ErrorBox>{error}</ErrorBox>
      {loading ? <Spinner /> : !data?.data.length ? (
        <Card><Empty icon={Briefcase} title={tr('Aucune offre', 'No offers')} action={<Button to="/entreprise/offres/nouvelle" icon={Plus}>{tr('Créer une offre', 'Create an offer')}</Button>} /></Card>
      ) : (
        <>
          <Card className="divide-y divide-outline-soft">
            {data.data.map((o) => (
              <div key={o.id} className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/entreprise/offres/${o.id}`} className="font-semibold hover:text-primary">{o.titre}</Link>
                    <StatusBadge status={o.statut} />
                    {o.candidatures_nouvelles > 0 && <Badge color="blue">{o.candidatures_nouvelles} {tr('nouvelle(s)', 'new')}</Badge>}
                  </div>
                  <p className="text-sm text-ink-soft">{o.domaine} · {o.ville} · {label(MODES, o.mode, lang)} · {o.duree_mois} {tr('mois', 'months')} · {tr('limite', 'deadline')} {date(o.date_limite, lang)}</p>
                  {o.statut === 'refusee' && o.moderation_note && <p className="mt-1 text-sm text-secondary">{tr('Motif du refus', 'Rejection reason')} : {o.moderation_note}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="secondary" icon={Users} to={`/entreprise/candidatures?offer_id=${o.id}`}>{o.applications_count}</Button>
                  {o.statut === 'publiee' && <Button size="sm" variant="ghost" icon={Eye} to={`/offres/${o.id}`}>{tr('Voir', 'View')}</Button>}
                  {['brouillon', 'refusee', 'en_attente'].includes(o.statut) && <Button size="sm" variant="ghost" icon={Pencil} to={`/entreprise/offres/${o.id}`}>{tr('Modifier', 'Edit')}</Button>}
                  {['brouillon', 'refusee'].includes(o.statut) && <Button size="sm" icon={Send} onClick={() => submit(o)}>{tr('Soumettre', 'Submit')}</Button>}
                  {o.statut === 'publiee' && <Button size="sm" variant="danger-ghost" icon={Lock} onClick={() => close(o)}>{tr('Clôturer', 'Close')}</Button>}
                  {['brouillon', 'refusee'].includes(o.statut) && o.applications_count === 0 && <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => remove(o)} aria-label={tr('Supprimer', 'Delete')} />}
                </div>
              </div>
            ))}
          </Card>
          <Pagination meta={data} onPage={setPage} />
        </>
      )}
    </>
  )
}
