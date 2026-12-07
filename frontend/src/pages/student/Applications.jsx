import { CalendarClock, ClipboardCheck, FileText, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, CompanyLogo, Empty, PageHeader, Spinner, StatusBadge, Tabs } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage } from '../../lib/api'
import { date } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

const GROUPS = { all: null, pending: ['recue', 'preselectionnee'], entretien: ['entretien'], acceptee: ['acceptee'], closed: ['refusee', 'retiree'] }

export default function StudentApplications() {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const [tab, setTab] = useState('all')
  const { data, loading, reload } = useFetch('/me/applications')

  const withdraw = async (a) => {
    if (!confirm(tr('Retirer cette candidature ? L’entreprise ne pourra plus la traiter.', 'Withdraw this application?'))) return
    try {
      await api.post(`/applications/${a.id}/withdraw`)
      toast.success(tr('Candidature retirée.', 'Application withdrawn.'))
      reload()
    } catch (e) { toast.error(errorMessage(e)) }
  }

  const c = data?.compteurs ?? {}
  const list = data?.candidatures.filter((a) => !GROUPS[tab] || GROUPS[tab].includes(a.statut)) ?? []

  return (
    <>
      <PageHeader eyebrow={tr('Espace étudiant', 'Student area')} title={tr('Suivi des candidatures', 'Application tracking')}>
        {tr('Suivez l’avancement de vos démarches auprès des entreprises.', 'Follow your applications in real time.')}
      </PageHeader>
      <div className="mb-5">
        <Tabs value={tab} onChange={setTab} tabs={[
          { value: 'all', label: tr('Toutes', 'All'), count: data?.candidatures.length },
          { value: 'pending', label: tr('En attente', 'Pending'), count: (c.recue ?? 0) + (c.preselectionnee ?? 0) },
          { value: 'entretien', label: tr('Entretien', 'Interview'), count: c.entretien ?? 0 },
          { value: 'acceptee', label: tr('Acceptées', 'Accepted'), count: c.acceptee ?? 0 },
          { value: 'closed', label: tr('Clôturées', 'Closed'), count: (c.refusee ?? 0) + (c.retiree ?? 0) },
        ]} />
      </div>
      {loading ? <Spinner /> : list.length === 0 ? (
        <Card><Empty icon={FileText} title={tr('Aucune candidature ici', 'No applications here')} action={<Button to="/offres">{tr('Trouver une offre', 'Find an offer')}</Button>} /></Card>
      ) : (
        <Card className="divide-y divide-outline-soft">
          {list.map((a) => (
            <div key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
              <CompanyLogo name={a.offer.company.raison_sociale} />
              <div className="min-w-0 flex-1">
                <Link to={`/offres/${a.offer.id}`} className="font-semibold hover:text-primary">{a.offer.titre}</Link>
                <p className="text-sm text-ink-soft">{a.offer.company.raison_sociale} · {a.offer.company.ville}</p>
                <p className="text-xs text-outline">{tr('Envoyée le', 'Sent on')} {date(a.created_at, lang)}</p>
              </div>
              <StatusBadge status={a.statut} />
              <div className="flex flex-wrap gap-2">
                {a.interviews?.some((i) => i.statut === 'propose') && <Button size="sm" variant="accent" icon={CalendarClock} to="/entretiens">{tr('Choisir un créneau', 'Pick a slot')}</Button>}
                {a.internship && <Button size="sm" icon={ClipboardCheck} to={`/stages/${a.internship.id}`}>{tr('Mon stage', 'My internship')}</Button>}
                {['recue', 'preselectionnee', 'entretien'].includes(a.statut) && <Button size="sm" variant="danger-ghost" icon={Undo2} onClick={() => withdraw(a)}>{tr('Retirer', 'Withdraw')}</Button>}
              </div>
            </div>
          ))}
        </Card>
      )}
    </>
  )
}
