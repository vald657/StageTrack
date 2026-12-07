import { CalendarCheck, CalendarClock, CalendarPlus, Clock, MapPin, Phone, Video, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, CompanyLogo, Empty, PageHeader, Spinner, StatusBadge, Tabs, cx } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, download, errorMessage } from '../../lib/api'
import { dateTime } from '../../lib/format'
import { label, MODES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

const MODE_ICON = { presentiel: MapPin, visio: Video, telephone: Phone }

/** Fonctionnalité 5 : l'entreprise propose des créneaux, l'étudiant en choisit un et récupère le .ics. */
export default function Interviews() {
  const { user } = useAuth()
  const { tr, lang } = useI18n()
  const toast = useToast()
  const isStudent = user.role === 'student'
  const { data, loading, reload } = useFetch('/interviews')
  const [tab, setTab] = useState('upcoming')
  const [picked, setPicked] = useState({})
  const [busy, setBusy] = useState(null)

  const list = (data ?? []).filter((i) => (tab === 'upcoming' ? ['propose', 'confirme'].includes(i.statut) : ['termine', 'annule'].includes(i.statut)))

  const choose = async (i) => {
    setBusy(i.id)
    try {
      await api.post(`/interviews/${i.id}/choose`, { slot_id: picked[i.id] })
      toast.success(tr('Créneau confirmé. Ajoutez-le à votre agenda !', 'Slot confirmed. Add it to your calendar!'))
      reload()
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(null) }
  }

  const close = async (i, statut) => {
    if (statut === 'annule' && !confirm(tr('Annuler cet entretien ?', 'Cancel this interview?'))) return
    try {
      await api.patch(`/company/interviews/${i.id}`, { statut })
      toast.success(statut === 'termine' ? tr('Entretien marqué comme terminé.', 'Interview marked as done.') : tr('Entretien annulé.', 'Interview cancelled.'))
      reload()
    } catch (e) { toast.error(errorMessage(e)) }
  }

  const ics = (i) => download(`/interviews/${i.id}/ics`, `entretien-${i.id}.ics`).catch((e) => toast.error(errorMessage(e)))

  return (
    <>
      <PageHeader eyebrow={tr('Agenda', 'Calendar')} title={tr('Entretiens', 'Interviews')}>
        {isStudent
          ? tr('Choisissez le créneau qui vous convient parmi ceux proposés par l’entreprise.', 'Pick the slot that suits you among those proposed by the company.')
          : tr('Les créneaux se proposent depuis la fiche d’une candidature.', 'Slots are proposed from an application’s page.')}
      </PageHeader>
      <div className="mb-5">
        <Tabs value={tab} onChange={setTab} tabs={[
          { value: 'upcoming', label: tr('À venir', 'Upcoming'), count: data?.filter((i) => ['propose', 'confirme'].includes(i.statut)).length },
          { value: 'past', label: tr('Historique', 'History'), count: data?.filter((i) => ['termine', 'annule'].includes(i.statut)).length },
        ]} />
      </div>

      {loading ? <Spinner /> : list.length === 0 ? (
        <Card><Empty icon={CalendarClock} title={tr('Aucun entretien', 'No interviews')} /></Card>
      ) : (
        <div className="space-y-4">
          {list.map((i) => {
            const Icon = MODE_ICON[i.mode] ?? CalendarClock
            const app = i.application
            return (
              <Card key={i.id} className={cx('p-5', i.statut === 'propose' && 'border-accent')}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <CompanyLogo name={isStudent ? app.offer.company.raison_sociale : app.student.user.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{isStudent ? app.offer.company.raison_sociale : app.student.user.name}</p>
                      <StatusBadge status={i.statut} />
                    </div>
                    {isStudent ? <p className="text-sm text-ink-soft">{app.offer.titre}</p>
                      : <Link to={`/entreprise/candidatures/${app.id}`} className="text-sm text-primary hover:underline">{app.offer.titre}</Link>}
                    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                      <li className="flex items-center gap-1.5"><Icon className="size-4" />{label(MODES, i.mode, lang)}{i.lieu_ou_lien && ` · ${i.lieu_ou_lien}`}</li>
                      <li className="flex items-center gap-1.5"><Clock className="size-4" />{i.duree_minutes} min</li>
                      {i.scheduled_at && <li className="flex items-center gap-1.5 font-medium text-ink"><CalendarCheck className="size-4 text-primary" />{dateTime(i.scheduled_at, lang)}</li>}
                    </ul>
                    {i.notes && <p className="mt-2 text-sm italic text-ink-soft">{i.notes}</p>}

                    {i.statut === 'propose' && (
                      <div className="mt-4">
                        <p className="mb-2 text-sm font-medium">{isStudent ? tr('Choisissez un créneau :', 'Pick a slot:') : tr('Créneaux proposés (en attente du choix) :', 'Proposed slots (awaiting choice):')}</p>
                        <div className="flex flex-wrap gap-2">
                          {i.slots.map((sl) => (
                            <button key={sl.id} type="button" disabled={!isStudent} onClick={() => setPicked({ ...picked, [i.id]: sl.id })}
                              className={cx('rounded-lg border px-3 py-2 text-sm transition', picked[i.id] === sl.id ? 'border-primary bg-primary-soft font-medium text-primary-dark' : 'border-outline-soft', isStudent && 'hover:border-primary')}>
                              {dateTime(sl.starts_at, lang)}
                            </button>
                          ))}
                        </div>
                        {isStudent && <Button className="mt-3" size="sm" icon={CalendarCheck} disabled={!picked[i.id]} loading={busy === i.id} onClick={() => choose(i)}>{tr('Confirmer ce créneau', 'Confirm this slot')}</Button>}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 sm:flex-col">
                    {i.statut === 'confirme' && <Button size="sm" variant="secondary" icon={CalendarPlus} onClick={() => ics(i)}>{tr('Ajouter à l’agenda', 'Add to calendar')}</Button>}
                    {!isStudent && i.statut === 'confirme' && <Button size="sm" icon={CalendarCheck} onClick={() => close(i, 'termine')}>{tr('Terminé', 'Done')}</Button>}
                    {!isStudent && ['propose', 'confirme'].includes(i.statut) && <Button size="sm" variant="danger-ghost" icon={XCircle} onClick={() => close(i, 'annule')}>{tr('Annuler', 'Cancel')}</Button>}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
