import { CalendarClock, GripVertical } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar, Button, Card, ErrorBox, Field, MatchBadge, Modal, PageHeader, Spinner, cx } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage } from '../../lib/api'
import { label, STATUS } from '../../lib/labels'
import { timeAgo, today } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

const ORDER = ['recue', 'preselectionnee', 'entretien', 'acceptee', 'refusee']
const TOP = { recue: 'border-t-sky-400', preselectionnee: 'border-t-violet-400', entretien: 'border-t-accent', acceptee: 'border-t-primary', refusee: 'border-t-secondary' }

/** Accepter une candidature crée le stage : on demande la date de début. */
export function AcceptModal({ application, onClose, onDone }) {
  const { tr } = useI18n()
  const toast = useToast()
  const [dates, setDates] = useState({ date_debut: today(), date_fin: '' })
  const [busy, setBusy] = useState(false)

  const accept = async () => {
    setBusy(true)
    try {
      await api.patch(`/company/applications/${application.id}/status`, { statut: 'acceptee', date_debut: dates.date_debut, date_fin: dates.date_fin || null })
      toast.success(tr('Candidature acceptée : le stage est créé.', 'Application accepted: internship created.'))
      onDone()
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  return (
    <Modal open onClose={onClose} title={tr('Accepter', 'Accept') + ' ' + application.student.user.name}
      footer={<><Button variant="secondary" onClick={onClose}>{tr('Annuler', 'Cancel')}</Button><Button loading={busy} disabled={!dates.date_debut} onClick={accept}>{tr('Accepter et créer le stage', 'Accept & create internship')}</Button></>}>
      <p className="mb-4 text-sm text-ink-soft">{tr('Le suivi hebdomadaire démarre à la date de début. Sans date de fin, elle est calculée avec la durée de l’offre.', 'Weekly follow-up starts on the start date. Without an end date, the offer duration is used.')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={tr('Date de début', 'Start date')}><input type="date" className="input" value={dates.date_debut} onChange={(e) => setDates({ ...dates, date_debut: e.target.value })} /></Field>
        <Field label={tr('Date de fin (facultatif)', 'End date (optional)')}><input type="date" className="input" value={dates.date_fin} min={dates.date_debut} onChange={(e) => setDates({ ...dates, date_fin: e.target.value })} /></Field>
      </div>
    </Modal>
  )
}

/** Fonctionnalité 4 : kanban des candidatures (glisser-déposer ou menu de chaque carte). */
export default function CompanyKanban() {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const offerId = params.get('offer_id') ?? ''
  const { data, loading, error, reload, setData } = useFetch('/company/applications', { params: { offer_id: offerId || undefined } })
  const { data: offers } = useFetch('/company/offers', { params: { per_page: 100 } })
  const [dragged, setDragged] = useState(null)
  const [over, setOver] = useState(null)
  const [accepting, setAccepting] = useState(null)

  if (loading && !data) return <Spinner />
  const transitions = data?.transitions ?? {}

  const move = async (app, to) => {
    if (app.statut === to) return
    if (!transitions[app.statut]?.includes(to)) {
      toast.error(tr(`Passage impossible : ${label(STATUS, app.statut, lang)} → ${label(STATUS, to, lang)}.`, `Not allowed: ${label(STATUS, app.statut, lang)} → ${label(STATUS, to, lang)}.`))
      return
    }
    if (to === 'acceptee') return setAccepting(app)
    if (to === 'refusee' && !confirm(tr('Refuser cette candidature ? L’étudiant sera notifié.', 'Reject this application? The student will be notified.'))) return
    // Mise à jour optimiste du tableau
    setData((d) => {
      const cols = structuredClone(d.colonnes)
      cols[app.statut].candidatures = cols[app.statut].candidatures.filter((a) => a.id !== app.id)
      cols[to].candidatures = [{ ...app, statut: to }, ...cols[to].candidatures]
      return { ...d, colonnes: cols }
    })
    try {
      await api.patch(`/company/applications/${app.id}/status`, { statut: to })
    } catch (e) { toast.error(errorMessage(e)); reload() }
  }

  return (
    <>
      <PageHeader eyebrow={tr('Recrutement', 'Recruiting')} title={tr('Candidatures', 'Applications')}
        actions={
          <select className="input w-64" value={offerId} onChange={(e) => setParams(e.target.value ? { offer_id: e.target.value } : {})} aria-label={tr('Filtrer par offre', 'Filter by offer')}>
            <option value="">{tr('Toutes les offres', 'All offers')}</option>
            {offers?.data.map((o) => <option key={o.id} value={o.id}>{o.titre}</option>)}
          </select>
        }>
        {tr('Faites glisser une carte d’une colonne à l’autre. Les cartes sont triées par compatibilité.', 'Drag cards between columns. Cards are sorted by match.')}
      </PageHeader>
      <ErrorBox>{error}</ErrorBox>

      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
        {ORDER.map((col) => {
          const column = data?.colonnes[col]
          const allowed = dragged && transitions[dragged.statut]?.includes(col)
          return (
            <section key={col}
              onDragOver={(e) => { if (allowed) { e.preventDefault(); setOver(col) } }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => { e.preventDefault(); setOver(null); if (dragged) move(dragged, col); setDragged(null) }}
              className={cx('flex w-72 shrink-0 flex-col rounded-2xl border-t-4 bg-surface-mid/70 p-3 transition', TOP[col], over === col && 'ring-2 ring-primary', dragged && !allowed && dragged.statut !== col && 'opacity-50')}>
              <header className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold">{label(STATUS, col, lang)}</h2>
                <span className="rounded-full bg-white px-2 text-xs font-medium text-ink-soft">{column?.candidatures.length ?? 0}</span>
              </header>
              <div className="flex min-h-24 flex-col gap-3">
                {column?.candidatures.map((a) => (
                  <Card key={a.id} draggable={transitions[a.statut]?.length > 0}
                    onDragStart={() => setDragged(a)} onDragEnd={() => { setDragged(null); setOver(null) }}
                    className={cx('p-3.5', transitions[a.statut]?.length > 0 && 'cursor-grab active:cursor-grabbing')}>
                    <div className="flex items-start gap-2.5">
                      <Avatar name={a.student.user.name} className="size-9 text-xs" />
                      <div className="min-w-0 flex-1">
                        <Link to={`/entreprise/candidatures/${a.id}`} className="block truncate text-sm font-semibold hover:text-primary">{a.student.user.name}</Link>
                        <p className="truncate text-xs text-ink-soft">{a.offer.titre}</p>
                      </div>
                      {transitions[a.statut]?.length > 0 && <GripVertical className="size-4 shrink-0 text-outline" />}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <MatchBadge score={a.match} />
                      <span className="text-xs text-outline">{timeAgo(a.created_at, lang)}</span>
                    </div>
                    {a.interviews?.[0] && ['propose', 'confirme'].includes(a.interviews[0].statut) && (
                      <p className="mt-2 flex items-center gap-1 text-xs text-accent-ink"><CalendarClock className="size-3.5" />{label(STATUS, a.interviews[0].statut, lang)}</p>
                    )}
                    {transitions[a.statut]?.length > 0 && (
                      <select className="mt-3 w-full rounded-lg border border-outline-soft bg-white px-2 py-1 text-xs" value="" onChange={(e) => move(a, e.target.value)} aria-label={tr('Déplacer vers', 'Move to')}>
                        <option value="">{tr('Déplacer vers…', 'Move to…')}</option>
                        {transitions[a.statut].map((t) => <option key={t} value={t}>{label(STATUS, t, lang)}</option>)}
                      </select>
                    )}
                  </Card>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      {accepting && <AcceptModal application={accepting} onClose={() => setAccepting(null)} onDone={() => { setAccepting(null); reload() }} />}
    </>
  )
}
