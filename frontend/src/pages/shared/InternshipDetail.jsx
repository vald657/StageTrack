import { AlertTriangle, ArrowLeft, Award, CheckCircle2, Download, FileDown, Paperclip, PenLine, Send, Star, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Avatar, Badge, Button, Card, Empty, ErrorBox, Field, Modal, ProgressRing, Spinner, StatusBadge, cx } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, download, errorMessage, fieldErrors } from '../../lib/api'
import { date, dateTime } from '../../lib/format'
import { CRITERIA, label } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

const BACK = { student: '/stages', company: '/entreprise/stages', admin: '/admin/stages' }

export function Stars({ value, onChange, size = 'size-5' }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} aria-label={`${n}/5`}
          className={cx('transition', onChange && 'hover:scale-110', n <= value ? 'text-accent' : 'text-surface-high')}>
          <Star className={cx(size, 'fill-current')} />
        </button>
      ))}
    </span>
  )
}

/** Écran « Suivi de stage » partagé : l'étudiant rédige, l'entreprise valide et évalue, l'admin consulte. */
export default function InternshipDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { tr, lang } = useI18n()
  const toast = useToast()
  const { data: s, loading, error, reload } = useFetch(`/internships/${id}`)
  const [reportModal, setReportModal] = useState(null) // { report? }
  const [reviewModal, setReviewModal] = useState(null) // rapport à examiner (entreprise)
  const [evalOpen, setEvalOpen] = useState(false)
  const [rateOpen, setRateOpen] = useState(false)

  if (loading && !s) return <Spinner />
  if (error) return <ErrorBox>{error}</ErrorBox>

  const role = user.role
  const isStudent = role === 'student'
  const isCompany = role === 'company'
  const p = s.progression
  const offer = s.application.offer
  const student = s.application.student
  const ongoing = s.statut === 'en_cours'
  const reports = [...s.weekly_reports].sort((a, b) => b.semaine - a.semaine)
  const doneWeeks = new Set(s.weekly_reports.map((r) => r.semaine))
  const missingWeeks = Array.from({ length: p.semaine_courante }, (_, i) => i + 1).filter((w) => !doneWeeks.has(w))
  const pct = Math.round((Math.min(p.semaine_courante, p.semaines_totales) / p.semaines_totales) * 100)

  const dl = (url, name) => download(url, name).catch((e) => toast.error(errorMessage(e)))

  const complete = async () => {
    if (!confirm(tr('Confirmer la fin du stage ? L’attestation sera émise immédiatement et le stage ne pourra plus être modifié.', 'Confirm the end of the internship? The certificate will be issued immediately.'))) return
    try {
      await api.post(`/company/internships/${s.id}/complete`)
      toast.success(tr('Stage terminé : attestation émise.', 'Internship completed: certificate issued.'))
      reload()
    } catch (e) { toast.error(errorMessage(e)) }
  }

  const revoke = async () => {
    const motif = prompt(tr('Motif de la révocation :', 'Revocation reason:'))
    if (!motif) return
    try {
      await api.post(`/admin/certificates/${s.certificate.id}/revoke`, { motif })
      toast.success(tr('Attestation révoquée.', 'Certificate revoked.'))
      reload()
    } catch (e) { toast.error(errorMessage(e)) }
  }

  return (
    <div className="space-y-6">
      <Button to={BACK[role]} variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3">{tr('Retour', 'Back')}</Button>

      <Card className="p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          <ProgressRing value={pct} size={88} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={s.statut} />
              {p.en_retard > 0 && ongoing && <Badge color="red"><AlertTriangle className="size-3" />{p.en_retard} {tr('rapport(s) en retard', 'late report(s)')}</Badge>}
            </div>
            <h1 className="mt-2 text-2xl font-semibold">{offer.titre}</h1>
            <p className="text-ink-soft">
              {isStudent ? offer.company.raison_sociale : student.user.name}
              {!isStudent && !isCompany && ` · ${offer.company.raison_sociale}`}
              {' · '}{date(s.date_debut, lang)} → {date(s.date_fin, lang)}
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-4 text-center">
            <div><dt className="text-xs text-ink-soft">{tr('Semaine', 'Week')}</dt><dd className="text-xl font-semibold">{Math.min(p.semaine_courante, p.semaines_totales)}/{p.semaines_totales}</dd></div>
            <div><dt className="text-xs text-ink-soft">{tr('Soumis', 'Submitted')}</dt><dd className="text-xl font-semibold">{p.rapports_soumis}</dd></div>
            <div><dt className="text-xs text-ink-soft">{tr('Validés', 'Approved')}</dt><dd className="text-xl font-semibold text-primary">{p.rapports_valides}</dd></div>
          </dl>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-outline-soft pt-5">
          {isStudent && ongoing && missingWeeks.length > 0 && <Button icon={PenLine} onClick={() => setReportModal({})}>{tr('Rédiger un rapport', 'Write a report')}</Button>}
          <Button variant="secondary" icon={FileDown} onClick={() => dl(`/internships/${s.id}/journal`, `journal-de-stage-${s.id}.pdf`)}>{tr('Journal de stage (PDF)', 'Internship log (PDF)')}</Button>
          {isCompany && ongoing && <Button variant="secondary" icon={Star} onClick={() => setEvalOpen(true)}>{s.evaluation ? tr('Modifier l’évaluation', 'Edit evaluation') : tr('Évaluer le stagiaire', 'Evaluate intern')}</Button>}
          {isCompany && ongoing && <Button variant="accent" icon={Award} disabled={!s.evaluation} title={s.evaluation ? '' : tr('Évaluez d’abord le stagiaire', 'Evaluate first')} onClick={complete}>{tr('Confirmer la fin du stage', 'Confirm completion')}</Button>}
          {s.certificate && <Button variant="secondary" icon={Download} onClick={() => dl(`/certificates/${s.certificate.id}/download`, `attestation-${s.certificate.reference}.pdf`)}>{tr('Attestation', 'Certificate')}</Button>}
          {role === 'admin' && s.certificate && !s.certificate.revoked_at && <Button variant="danger-ghost" onClick={revoke}>{tr('Révoquer l’attestation', 'Revoke certificate')}</Button>}
          {isStudent && s.statut === 'termine' && !s.review && <Button variant="accent" icon={Star} onClick={() => setRateOpen(true)}>{tr('Donner mon avis sur l’entreprise', 'Review the company')}</Button>}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="mb-3 font-semibold">{tr('Rapports hebdomadaires', 'Weekly reports')}</h2>
          {reports.length === 0 ? (
            <Card><Empty title={tr('Aucun rapport pour l’instant', 'No reports yet')}>{isStudent ? tr('Rédigez votre premier rapport de la semaine.', 'Write your first weekly report.') : tr('Le stagiaire n’a encore rien soumis.', 'The intern hasn’t submitted anything yet.')}</Empty></Card>
          ) : (
            <ol className="space-y-4">
              {reports.map((r) => (
                <li key={r.id}><Card className={cx('p-5', r.statut === 'a_corriger' && 'border-secondary/40', r.statut === 'soumis' && isCompany && 'border-accent')}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{tr('Semaine', 'Week')} {r.semaine}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-outline">{dateTime(r.updated_at, lang)}</span>
                      <StatusBadge status={r.statut} />
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm">{r.activites}</p>
                  {r.difficultes && (
                    <div className="mt-3 rounded-lg bg-surface-low p-3 text-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{tr('Difficultés', 'Difficulties')}</p>
                      <p className="mt-1 whitespace-pre-line">{r.difficultes}</p>
                    </div>
                  )}
                  {r.attachments?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {r.attachments.map((a) => (
                        <button key={a.id} onClick={() => dl(`/attachments/${a.id}`, a.original_name)} className="inline-flex items-center gap-1.5 rounded-lg border border-outline-soft px-2.5 py-1 text-xs hover:bg-surface-low">
                          <Paperclip className="size-3.5" />{a.original_name}
                        </button>
                      ))}
                    </div>
                  )}
                  {r.commentaire_entreprise && (
                    <div className={cx('mt-3 rounded-lg border-l-4 p-3 text-sm', r.statut === 'a_corriger' ? 'border-secondary bg-secondary-soft/40' : 'border-primary bg-primary-soft/40')}>
                      <p className="text-xs font-semibold">{tr('Commentaire du tuteur', 'Supervisor comment')}</p>
                      <p className="mt-1 whitespace-pre-line">{r.commentaire_entreprise}</p>
                    </div>
                  )}
                  <div className="mt-3 flex gap-2">
                    {isStudent && r.statut === 'a_corriger' && <Button size="sm" icon={PenLine} onClick={() => setReportModal({ report: r })}>{tr('Corriger', 'Revise')}</Button>}
                    {isCompany && r.statut === 'soumis' && ongoing && <Button size="sm" icon={CheckCircle2} onClick={() => setReviewModal(r)}>{tr('Examiner', 'Review')}</Button>}
                  </div>
                </Card></li>
              ))}
            </ol>
          )}
        </div>

        <aside className="space-y-6">
          {isStudent ? (
            <Card className="p-5">
              <p className="mb-3 font-semibold">{tr('Entreprise d’accueil', 'Host company')}</p>
              <div className="flex items-center gap-3">
                <Avatar name={offer.company.raison_sociale} />
                <div className="min-w-0">
                  <p className="truncate font-medium">{offer.company.raison_sociale}</p>
                  <p className="truncate text-sm text-ink-soft">{offer.company.ville}</p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-5">
              <p className="mb-3 font-semibold">{tr('Stagiaire', 'Intern')}</p>
              <div className="flex items-center gap-3">
                <Avatar name={student.user.name} />
                <div className="min-w-0">
                  <p className="truncate font-medium">{student.user.name}</p>
                  <p className="truncate text-sm text-ink-soft">{[student.filiere, student.niveau].filter(Boolean).join(' · ')}</p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 text-sm">
                {student.etablissement && <li className="text-ink-soft">{student.etablissement}</li>}
                <li><a href={`mailto:${student.user.email}`} className="text-primary hover:underline">{student.user.email}</a></li>
                {student.user.phone && <li>{student.user.phone}</li>}
                {student.ville && <li className="text-ink-soft">{student.ville}</li>}
              </ul>
              {student.competences?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">{student.competences.map((c) => <Badge key={c} color="green">{c}</Badge>)}</div>
              )}
              {isCompany && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-outline-soft pt-4">
                  <Button size="sm" variant="secondary" icon={UserRound} to={`/entreprise/candidatures/${s.application_id}`}>{tr('Profil complet', 'Full profile')}</Button>
                  {s.stagiaire_a_un_cv && <Button size="sm" variant="secondary" icon={Download} onClick={() => dl(`/company/applications/${s.application_id}/cv`, `CV-${student.user.name}.pdf`)}>CV</Button>}
                </div>
              )}
            </Card>
          )}

          {isStudent && ongoing && missingWeeks.length > 0 && (
            <Card className="border-accent p-5">
              <p className="font-semibold">{tr('Semaines sans rapport', 'Weeks without report')}</p>
              <p className="mt-1 text-sm text-ink-soft">{missingWeeks.map((w) => `S${w}`).join(', ')}</p>
            </Card>
          )}

          <Card className="p-5">
            <p className="mb-3 font-semibold">{tr('Évaluation de fin de stage', 'Final evaluation')}</p>
            {s.evaluation ? (
              <>
                <p className="text-3xl font-semibold text-primary">{s.evaluation.note_globale}<span className="text-base text-ink-soft"> / 5</span></p>
                <ul className="mt-3 space-y-2">
                  {Object.entries(s.evaluation.criteres).map(([k, v]) => (
                    <li key={k} className="flex items-center justify-between gap-2 text-sm"><span>{label(CRITERIA, k, lang)}</span><Stars value={v} size="size-4" /></li>
                  ))}
                </ul>
                {s.evaluation.appreciation && <p className="mt-3 text-sm italic text-ink-soft">« {s.evaluation.appreciation} »</p>}
              </>
            ) : <p className="text-sm text-ink-soft">{tr('Pas encore évalué. L’entreprise remplit la grille avant de confirmer la fin du stage.', 'Not evaluated yet.')}</p>}
          </Card>

          {s.review && (
            <Card className="p-5">
              <p className="mb-2 font-semibold">{tr('Avis du stagiaire', 'Intern’s review')}</p>
              <Stars value={s.review.note} />
              {s.review.commentaire && <p className="mt-2 text-sm text-ink-soft">{s.review.commentaire}</p>}
            </Card>
          )}

          {s.certificate && (
            <Card className="p-5">
              <p className="font-semibold">{tr('Attestation', 'Certificate')}</p>
              <p className="mt-1 font-mono text-sm">{s.certificate.reference}</p>
              <p className="text-xs text-ink-soft">{tr('Émise le', 'Issued on')} {date(s.certificate.issued_at, lang)}</p>
              {s.certificate.revoked_at && <Badge color="red" className="mt-2">{tr('Révoquée', 'Revoked')}</Badge>}
            </Card>
          )}
        </aside>
      </div>

      {reportModal && <ReportForm internship={s} report={reportModal.report} weeks={missingWeeks} onClose={() => setReportModal(null)} onDone={() => { setReportModal(null); reload() }} />}
      {reviewModal && <ReviewForm report={reviewModal} onClose={() => setReviewModal(null)} onDone={() => { setReviewModal(null); reload() }} />}
      {evalOpen && <EvaluationForm internship={s} onClose={() => setEvalOpen(false)} onDone={() => { setEvalOpen(false); reload() }} />}
      {rateOpen && <CompanyReviewForm internship={s} onClose={() => setRateOpen(false)} onDone={() => { setRateOpen(false); reload() }} />}
    </div>
  )
}

/** Étudiant : nouveau rapport ou correction d'un rapport « à corriger ». */
function ReportForm({ internship, report, weeks, onClose, onDone }) {
  const { tr } = useI18n()
  const toast = useToast()
  const [form, setForm] = useState({ semaine: report?.semaine ?? weeks[0] ?? 1, activites: report?.activites ?? '', difficultes: report?.difficultes ?? '' })
  const [files, setFiles] = useState([])
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true); setErrors({})
    const body = new FormData()
    if (!report) body.append('semaine', form.semaine)
    body.append('activites', form.activites)
    body.append('difficultes', form.difficultes ?? '')
    files.forEach((f) => body.append('pieces_jointes[]', f))
    try {
      await api.post(report ? `/weekly-reports/${report.id}` : `/internships/${internship.id}/weekly-reports`, body)
      toast.success(report ? tr('Rapport corrigé et renvoyé.', 'Report revised and resubmitted.') : tr('Rapport soumis à votre tuteur.', 'Report submitted to your supervisor.'))
      onDone()
    } catch (e) { setErrors(fieldErrors(e)); toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  return (
    <Modal open onClose={onClose} wide title={report ? `${tr('Corriger le rapport — semaine', 'Revise report — week')} ${report.semaine}` : tr('Rapport hebdomadaire', 'Weekly report')}
      footer={<><Button variant="secondary" onClick={onClose}>{tr('Annuler', 'Cancel')}</Button><Button icon={Send} loading={busy} disabled={form.activites.trim().length < 20} onClick={submit}>{tr('Soumettre', 'Submit')}</Button></>}>
      <div className="space-y-4">
        {report?.commentaire_entreprise && <ErrorBox>{report.commentaire_entreprise}</ErrorBox>}
        {!report && (
          <Field label={tr('Semaine', 'Week')} error={errors.semaine}>
            <select className="input" value={form.semaine} onChange={(e) => setForm({ ...form, semaine: Number(e.target.value) })}>
              {weeks.map((w) => <option key={w} value={w}>{tr('Semaine', 'Week')} {w}</option>)}
            </select>
          </Field>
        )}
        <Field label={tr('Activités réalisées', 'Activities')} error={errors.activites} hint={tr('20 caractères minimum.', 'At least 20 characters.')}>
          <textarea className="input min-h-36" value={form.activites} onChange={(e) => setForm({ ...form, activites: e.target.value })} />
        </Field>
        <Field label={tr('Difficultés rencontrées (facultatif)', 'Difficulties (optional)')} error={errors.difficultes}>
          <textarea className="input min-h-20" value={form.difficultes ?? ''} onChange={(e) => setForm({ ...form, difficultes: e.target.value })} />
        </Field>
        <Field label={tr('Pièces jointes (5 max, 5 Mo chacune)', 'Attachments (max 5, 5 MB each)')} error={errors.pieces_jointes || Object.entries(errors).find(([k]) => k.startsWith('pieces_jointes.'))?.[1]}>
          <input type="file" multiple accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip" className="block text-sm" onChange={(e) => setFiles([...e.target.files].slice(0, 5))} />
        </Field>
      </div>
    </Modal>
  )
}

/** Entreprise : valider un rapport ou le renvoyer à corriger. */
function ReviewForm({ report, onClose, onDone }) {
  const { tr } = useI18n()
  const toast = useToast()
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(null)

  const send = async (statut) => {
    setBusy(statut)
    try {
      await api.patch(`/company/weekly-reports/${report.id}/review`, { statut, commentaire_entreprise: comment || null })
      toast.success(statut === 'valide' ? tr('Rapport validé.', 'Report approved.') : tr('Rapport renvoyé au stagiaire.', 'Report sent back to the intern.'))
      onDone()
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(null) }
  }

  return (
    <Modal open onClose={onClose} title={`${tr('Rapport — semaine', 'Report — week')} ${report.semaine}`}
      footer={<>
        <Button variant="danger-ghost" loading={busy === 'a_corriger'} disabled={!comment.trim()} onClick={() => send('a_corriger')}>{tr('À corriger', 'Request changes')}</Button>
        <Button icon={CheckCircle2} loading={busy === 'valide'} onClick={() => send('valide')}>{tr('Valider', 'Approve')}</Button>
      </>}>
      <p className="whitespace-pre-line text-sm">{report.activites}</p>
      <Field label={tr('Commentaire (obligatoire pour « à corriger »)', 'Comment (required to request changes)')} className="mt-4">
        <textarea className="input min-h-24" value={comment} onChange={(e) => setComment(e.target.value)} />
      </Field>
    </Modal>
  )
}

/** Entreprise : grille d'évaluation (6 critères, 1 à 5). */
function EvaluationForm({ internship, onClose, onDone }) {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const grid = internship.grille_evaluation ?? Object.keys(CRITERIA)
  const [criteres, setCriteres] = useState(() => Object.fromEntries(grid.map((c) => [c, internship.evaluation?.criteres?.[c] ?? 0])))
  const [appreciation, setAppreciation] = useState(internship.evaluation?.appreciation ?? '')
  const [busy, setBusy] = useState(false)
  const complete = grid.every((c) => criteres[c] > 0)
  const avg = complete ? (grid.reduce((s, c) => s + criteres[c], 0) / grid.length).toFixed(1) : '—'

  const save = async () => {
    setBusy(true)
    try {
      await api.put(`/company/internships/${internship.id}/evaluation`, { criteres, appreciation })
      toast.success(tr('Évaluation enregistrée.', 'Evaluation saved.'))
      onDone()
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  return (
    <Modal open onClose={onClose} title={tr('Évaluation du stagiaire', 'Intern evaluation')}
      footer={<><Button variant="secondary" onClick={onClose}>{tr('Annuler', 'Cancel')}</Button><Button loading={busy} disabled={!complete} onClick={save}>{tr('Enregistrer', 'Save')}</Button></>}>
      <ul className="space-y-3">
        {grid.map((c) => (
          <li key={c} className="flex items-center justify-between gap-3">
            <span className="text-sm">{label(CRITERIA, c, lang)}</span>
            <Stars value={criteres[c]} onChange={(n) => setCriteres({ ...criteres, [c]: n })} />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">{tr('Note globale', 'Overall')} : <strong>{avg} / 5</strong></p>
      <Field label={tr('Appréciation (reprise sur l’attestation)', 'Comment (shown on the certificate)')} className="mt-4">
        <textarea className="input min-h-24" value={appreciation} onChange={(e) => setAppreciation(e.target.value)} />
      </Field>
    </Modal>
  )
}

/** Étudiant : avis sur l'entreprise après le stage (score de fiabilité). */
function CompanyReviewForm({ internship, onClose, onDone }) {
  const { tr } = useI18n()
  const toast = useToast()
  const [note, setNote] = useState(0)
  const [commentaire, setCommentaire] = useState('')
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    try {
      await api.post(`/internships/${internship.id}/review`, { note, commentaire })
      toast.success(tr('Merci pour votre avis !', 'Thanks for your review!'))
      onDone()
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  return (
    <Modal open onClose={onClose} title={tr('Votre avis sur', 'Your review of') + ' ' + internship.application.offer.company.raison_sociale}
      footer={<><Button variant="secondary" onClick={onClose}>{tr('Annuler', 'Cancel')}</Button><Button loading={busy} disabled={!note} onClick={save}>{tr('Publier', 'Publish')}</Button></>}>
      <Stars value={note} onChange={setNote} size="size-7" />
      <Field label={tr('Commentaire (facultatif)', 'Comment (optional)')} className="mt-4">
        <textarea className="input min-h-24" value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
      </Field>
    </Modal>
  )
}
