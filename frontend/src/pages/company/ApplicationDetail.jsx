import { ArrowLeft, CalendarPlus, ClipboardCheck, Download, Mail, Phone, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Avatar, Badge, Button, Card, ErrorBox, Field, MatchBadge, Modal, Spinner, StatusBadge } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, download, errorMessage, fieldErrors } from '../../lib/api'
import { date, dateTime } from '../../lib/format'
import { label, MODES, STATUS } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'
import { AcceptModal } from './Kanban'

const TRANSITIONS = {
  recue: ['preselectionnee', 'entretien', 'acceptee', 'refusee'],
  preselectionnee: ['entretien', 'acceptee', 'refusee', 'recue'],
  entretien: ['acceptee', 'refusee', 'preselectionnee'],
}
const CRITERIA_LABELS = { competences: ['Compétences', 'Skills', 40], filiere: ['Filière', 'Field', 25], ville: ['Ville', 'City', 20], niveau: ['Niveau', 'Level', 15] }

export default function CompanyApplicationDetail() {
  const { id } = useParams()
  const { tr, lang } = useI18n()
  const toast = useToast()
  const { data: a, loading, error, reload } = useFetch(`/applications/${id}`)
  const [accepting, setAccepting] = useState(false)
  const [planning, setPlanning] = useState(false)

  if (loading && !a) return <Spinner />
  if (error) return <ErrorBox>{error}</ErrorBox>
  const st = a.student
  const next = TRANSITIONS[a.statut] ?? []

  const move = async (statut) => {
    if (statut === 'acceptee') return setAccepting(true)
    if (statut === 'refusee' && !confirm(tr('Refuser cette candidature ?', 'Reject this application?'))) return
    try {
      await api.patch(`/company/applications/${a.id}/status`, { statut })
      toast.success(tr('Statut mis à jour.', 'Status updated.'))
      reload()
    } catch (e) { toast.error(errorMessage(e)) }
  }

  return (
    <div className="space-y-6">
      <Button to="/entreprise/candidatures" variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3">{tr('Kanban', 'Board')}</Button>

      <Card className="p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <Avatar name={st.user.name} className="size-16 text-lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-semibold">{st.user.name}</h1><StatusBadge status={a.statut} /></div>
            <p className="text-ink-soft">{[st.filiere, st.niveau, st.etablissement].filter(Boolean).join(' · ')}</p>
            <p className="mt-1 text-sm">{tr('Candidature pour', 'Applied for')} <strong>{a.offer.titre}</strong> · {date(a.created_at, lang)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {st.has_cv && <Button variant="secondary" icon={Download} onClick={() => download(`/company/applications/${a.id}/cv`, `CV-${st.user.name}.pdf`).catch((e) => toast.error(errorMessage(e)))}>CV</Button>}
            {['recue', 'preselectionnee', 'entretien'].includes(a.statut) && <Button variant="accent" icon={CalendarPlus} onClick={() => setPlanning(true)}>{tr('Proposer un entretien', 'Propose an interview')}</Button>}
            {a.internship && <Button icon={ClipboardCheck} to={`/entreprise/stages/${a.internship.id}`}>{tr('Suivi du stage', 'Internship')}</Button>}
          </div>
        </div>
        {next.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-outline-soft pt-5">
            <span className="text-sm text-ink-soft">{tr('Passer à :', 'Move to:')}</span>
            {next.map((s) => <Button key={s} size="sm" variant={s === 'acceptee' ? 'primary' : s === 'refusee' ? 'danger-ghost' : 'secondary'} onClick={() => move(s)}>{label(STATUS, s, lang)}</Button>)}
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-2 font-semibold">{tr('Lettre de motivation', 'Cover letter')}</h2>
            <p className="whitespace-pre-line text-sm">{a.lettre_motivation || <span className="text-ink-soft">{tr('Aucune lettre.', 'No letter.')}</span>}</p>
          </Card>
          {st.bio && <Card className="p-6"><h2 className="mb-2 font-semibold">{tr('Présentation', 'About')}</h2><p className="whitespace-pre-line text-sm">{st.bio}</p></Card>}
          {a.interviews.length > 0 && (
            <Card className="p-6">
              <h2 className="mb-3 font-semibold">{tr('Entretiens', 'Interviews')}</h2>
              <ul className="space-y-3">
                {a.interviews.map((i) => (
                  <li key={i.id} className="rounded-xl bg-surface-low p-3 text-sm">
                    <div className="flex items-center justify-between gap-2"><span>{label(MODES, i.mode, lang)} · {i.duree_minutes} min</span><StatusBadge status={i.statut} /></div>
                    <p className="mt-1 text-ink-soft">{i.scheduled_at ? dateTime(i.scheduled_at, lang) : i.slots.map((s) => dateTime(s.starts_at, lang)).join(' · ')}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
        <aside className="space-y-6">
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between"><p className="font-semibold">{tr('Compatibilité', 'Match')}</p><MatchBadge score={a.match.score} /></div>
            <ul className="space-y-2.5">
              {Object.entries(a.match.details).map(([k, v]) => {
                const [fr, en, max] = CRITERIA_LABELS[k] ?? [k, k, 100]
                return (
                  <li key={k}>
                    <div className="mb-1 flex justify-between text-sm"><span>{lang === 'en' ? en : fr}</span><span className="tabular-nums text-ink-soft">{v}/{max}</span></div>
                    <div className="h-1.5 rounded-full bg-surface-high"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${(v / max) * 100}%` }} /></div>
                  </li>
                )
              })}
            </ul>
            {a.match.competences_manquantes?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{tr('Compétences manquantes', 'Missing skills')}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">{a.match.competences_manquantes.map((c) => <Badge key={c} color="red">{c}</Badge>)}</div>
              </div>
            )}
          </Card>
          <Card className="p-5">
            <p className="mb-3 font-semibold">{tr('Contact', 'Contact')}</p>
            <p className="flex items-center gap-2 text-sm"><Mail className="size-4 text-outline" /><a href={`mailto:${st.user.email}`} className="text-primary hover:underline">{st.user.email}</a></p>
            {st.user.phone && <p className="mt-2 flex items-center gap-2 text-sm"><Phone className="size-4 text-outline" />{st.user.phone}</p>}
            {st.ville && <p className="mt-2 text-sm text-ink-soft">{st.ville}</p>}
          </Card>
          {st.competences?.length > 0 && (
            <Card className="p-5">
              <p className="mb-2 font-semibold">{tr('Compétences', 'Skills')}</p>
              <div className="flex flex-wrap gap-1.5">{st.competences.map((c) => <Badge key={c} color="green">{c}</Badge>)}</div>
            </Card>
          )}
        </aside>
      </div>

      {accepting && <AcceptModal application={a} onClose={() => setAccepting(false)} onDone={() => { setAccepting(false); reload() }} />}
      {planning && <InterviewModal application={a} onClose={() => setPlanning(false)} onDone={() => { setPlanning(false); reload() }} />}
    </div>
  )
}

/** Fonctionnalité 5 : proposer 1 à 5 créneaux à l'étudiant. */
function InterviewModal({ application, onClose, onDone }) {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const [form, setForm] = useState({ mode: 'visio', lieu_ou_lien: '', duree_minutes: 30, notes: '' })
  const [slots, setSlots] = useState([''])
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const save = async () => {
    setBusy(true); setErrors({})
    try {
      await api.post(`/company/applications/${application.id}/interviews`, { ...form, duree_minutes: Number(form.duree_minutes), creneaux: slots.filter(Boolean) })
      toast.success(tr('Créneaux envoyés à l’étudiant.', 'Slots sent to the student.'))
      onDone()
    } catch (e) { setErrors(fieldErrors(e)); toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  return (
    <Modal open onClose={onClose} wide title={tr('Proposer un entretien', 'Propose an interview')}
      footer={<><Button variant="secondary" onClick={onClose}>{tr('Annuler', 'Cancel')}</Button><Button loading={busy} disabled={!slots.some(Boolean)} onClick={save}>{tr('Envoyer les créneaux', 'Send slots')}</Button></>}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Mode" error={errors.mode}>
            <select className="input" value={form.mode} onChange={set('mode')}>{['visio', 'presentiel', 'telephone'].map((m) => <option key={m} value={m}>{label(MODES, m, lang)}</option>)}</select>
          </Field>
          <Field label={tr('Durée (min)', 'Duration (min)')} error={errors.duree_minutes}><input type="number" min="10" max="240" step="5" className="input" value={form.duree_minutes} onChange={set('duree_minutes')} /></Field>
          <Field label={form.mode === 'presentiel' ? tr('Adresse', 'Address') : form.mode === 'visio' ? tr('Lien', 'Link') : tr('Numéro', 'Number')} error={errors.lieu_ou_lien}><input className="input" value={form.lieu_ou_lien} onChange={set('lieu_ou_lien')} /></Field>
        </div>
        <div>
          <span className="label">{tr('Créneaux proposés (1 à 5)', 'Proposed slots (1 to 5)')}</span>
          <div className="space-y-2">
            {slots.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input type="datetime-local" className="input" value={s} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? e.target.value : x)))} />
                {slots.length > 1 && <Button variant="danger-ghost" icon={slots.length > 1 ? Trash2 : X} onClick={() => setSlots(slots.filter((_, j) => j !== i))} aria-label={tr('Retirer', 'Remove')} />}
              </div>
            ))}
          </div>
          {Object.entries(errors).filter(([k]) => k.startsWith('creneaux')).map(([k, v]) => <p key={k} className="mt-1 text-xs text-secondary">{v}</p>)}
          {slots.length < 5 && <Button variant="ghost" size="sm" icon={Plus} className="mt-2" onClick={() => setSlots([...slots, ''])}>{tr('Ajouter un créneau', 'Add a slot')}</Button>}
        </div>
        <Field label={tr('Note pour l’étudiant (facultatif)', 'Note for the student (optional)')} error={errors.notes}><textarea className="input min-h-20" value={form.notes} onChange={set('notes')} /></Field>
      </div>
    </Modal>
  )
}
