import { ArrowLeft, Save, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, ErrorBox, Field, PageHeader, Spinner, StatusBadge, TagInput } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage, fieldErrors } from '../../lib/api'
import { label, MODES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

const EMPTY = { titre: '', description: '', domaine: '', ville: '', mode: 'presentiel', duree_mois: 3, indemnite: '', niveau_requis: '', filieres: [], competences: [], date_limite: '' }
const FIELDS = Object.keys(EMPTY)

/** Création et modification d'une offre. Toute modification la renvoie en brouillon. */
export default function CompanyOfferForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const { tr, lang } = useI18n()
  const toast = useToast()
  const { data: offer, loading, error } = useFetch(editing ? `/company/offers/${id}` : null)
  const { data: filters } = useFetch('/offers/filters')
  const [form, setForm] = useState(editing ? null : EMPTY)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(null)

  useEffect(() => {
    if (!offer) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm(Object.fromEntries(FIELDS.map((k) => [k, k === 'date_limite' ? offer[k]?.slice(0, 10) ?? '' : offer[k] ?? EMPTY[k]])))
  }, [offer])

  if (error) return <ErrorBox>{error}</ErrorBox>
  if ((editing && loading) || !form) return <Spinner />
  const locked = editing && !['brouillon', 'refusee', 'en_attente'].includes(offer.statut)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const save = async (soumettre) => {
    setBusy(soumettre ? 'submit' : 'draft'); setErrors({})
    const payload = { ...form, indemnite: form.indemnite === '' ? null : Number(form.indemnite), duree_mois: Number(form.duree_mois) }
    try {
      if (editing) {
        await api.put(`/company/offers/${id}`, payload)
        if (soumettre) await api.post(`/company/offers/${id}/submit`)
      } else {
        await api.post('/company/offers', { ...payload, soumettre })
      }
      toast.success(soumettre ? tr('Offre envoyée en modération.', 'Offer sent for review.') : tr('Brouillon enregistré.', 'Draft saved.'))
      navigate('/entreprise/offres')
    } catch (e) { setErrors(fieldErrors(e)); toast.error(errorMessage(e)) } finally { setBusy(null) }
  }

  return (
    <>
      <Button to="/entreprise/offres" variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3 mb-2">{tr('Mes offres', 'My offers')}</Button>
      <PageHeader eyebrow={editing ? <StatusBadge status={offer.statut} /> : tr('Nouvelle offre', 'New offer')}
        title={editing ? offer.titre : tr('Publier une offre de stage', 'Post an internship offer')}>
        {tr('Les compétences et filières renseignées servent au calcul de compatibilité avec les étudiants.', 'Skills and fields are used to compute the match with students.')}
      </PageHeader>
      {locked && <div className="mb-4"><ErrorBox>{tr('Cette offre n’est plus modifiable (publiée ou clôturée).', 'This offer can no longer be edited.')}</ErrorBox></div>}
      {editing && offer.statut === 'refusee' && offer.moderation_note && <div className="mb-4"><ErrorBox>{tr('Motif du refus', 'Rejection reason')} : {offer.moderation_note}</ErrorBox></div>}

      <form onSubmit={(e) => { e.preventDefault(); save(true) }}>
        <fieldset disabled={locked} className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Card className="space-y-4 p-6">
            <Field label={tr('Intitulé du poste', 'Job title')} error={errors.titre}><input className="input" required value={form.titre} onChange={set('titre')} placeholder={tr('Ex. Stagiaire développeur web', 'e.g. Web developer intern')} /></Field>
            <Field label={tr('Description et missions', 'Description & tasks')} error={errors.description}><textarea className="input min-h-56" required value={form.description} onChange={set('description')} /></Field>
            <Field label={tr('Compétences recherchées', 'Required skills')} error={errors.competences} hint={tr('Entrée ou virgule pour ajouter.', 'Press Enter or comma to add.')}>
              <TagInput value={form.competences} onChange={(competences) => setForm({ ...form, competences })} placeholder="Laravel, SQL, Excel…" />
            </Field>
            <Field label={tr('Filières visées', 'Target fields of study')} error={errors.filieres}>
              <TagInput value={form.filieres} onChange={(filieres) => setForm({ ...form, filieres })} placeholder={tr('Génie logiciel, Réseaux…', 'Software engineering…')} />
            </Field>
          </Card>
          <Card className="space-y-4 p-6">
            <Field label={tr('Domaine', 'Field')} error={errors.domaine}>
              <input className="input" required list="domaines" value={form.domaine} onChange={set('domaine')} />
              <datalist id="domaines">{filters?.domaines.map((d) => <option key={d} value={d} />)}</datalist>
            </Field>
            <Field label={tr('Ville', 'City')} error={errors.ville}>
              <input className="input" required list="villes" value={form.ville} onChange={set('ville')} />
              <datalist id="villes">{filters?.villes.map((v) => <option key={v} value={v} />)}</datalist>
            </Field>
            <Field label={tr('Mode de travail', 'Work mode')} error={errors.mode}>
              <select className="input" value={form.mode} onChange={set('mode')}>
                {['presentiel', 'hybride', 'teletravail'].map((m) => <option key={m} value={m}>{label(MODES, m, lang)}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={tr('Durée (mois)', 'Duration (months)')} error={errors.duree_mois}><input type="number" min="1" max="12" required className="input" value={form.duree_mois} onChange={set('duree_mois')} /></Field>
              <Field label={tr('Indemnité (FCFA)', 'Stipend (XAF)')} error={errors.indemnite}><input type="number" min="0" step="5000" className="input" value={form.indemnite ?? ''} onChange={set('indemnite')} placeholder="0" /></Field>
            </div>
            <Field label={tr('Niveau requis', 'Required level')} error={errors.niveau_requis}><input className="input" value={form.niveau_requis ?? ''} onChange={set('niveau_requis')} placeholder="Licence 3" /></Field>
            <Field label={tr('Date limite de candidature', 'Application deadline')} error={errors.date_limite}><input type="date" required className="input" value={form.date_limite} onChange={set('date_limite')} /></Field>
            <div className="flex flex-col gap-2 border-t border-outline-soft pt-4">
              <Button type="submit" icon={Send} loading={busy === 'submit'}>{tr('Soumettre à la modération', 'Submit for review')}</Button>
              <Button type="button" variant="secondary" icon={Save} loading={busy === 'draft'} onClick={() => save(false)}>{tr('Enregistrer en brouillon', 'Save as draft')}</Button>
            </div>
          </Card>
        </fieldset>
      </form>
    </>
  )
}
