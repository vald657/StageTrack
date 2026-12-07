import { ArrowLeft, Banknote, Building2, CalendarDays, CheckCircle2, Clock, GraduationCap, Heart, MapPin, Send } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import FlagButton from '../../components/FlagButton'
import Reliability from '../../components/Reliability'
import { Badge, Button, Card, CompanyLogo, ErrorBox, Field, MatchBadge, Modal, Spinner } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage } from '../../lib/api'
import { toggleFavorite } from '../../lib/favorites'
import { date, money } from '../../lib/format'
import { label, MODES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

export default function OfferDetail() {
  const { id } = useParams()
  const { tr, lang } = useI18n()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { data: offer, loading, error, setData } = useFetch(`/offers/${id}`)
  const [applyOpen, setApplyOpen] = useState(false)
  const [letter, setLetter] = useState('')
  const [busy, setBusy] = useState(false)
  const isStudent = user?.role === 'student'

  if (loading) return <Spinner />
  if (error) return <div className="mx-auto max-w-3xl p-6"><ErrorBox>{error}</ErrorBox></div>

  const apply = async () => {
    setBusy(true)
    try {
      await api.post(`/offers/${id}/apply`, { lettre_motivation: letter })
      setData({ ...offer, deja_postule: true })
      setApplyOpen(false)
      toast.success(tr('Candidature envoyée ! L’entreprise a été prévenue.', 'Application sent! The company has been notified.'))
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  const fav = async () => {
    try { setData({ ...offer, favori: await toggleFavorite(offer) }) } catch (e) { toast.error(errorMessage(e)) }
  }

  const facts = [
    [MapPin, tr('Lieu', 'Location'), `${offer.ville} · ${label(MODES, offer.mode, lang)}`],
    [Clock, tr('Durée', 'Duration'), `${offer.duree_mois} ${tr('mois', 'months')}`],
    [Banknote, tr('Indemnité', 'Stipend'), offer.indemnite ? `${money(offer.indemnite, lang)} / ${tr('mois', 'month')}` : tr('Non rémunéré', 'Unpaid')],
    [GraduationCap, tr('Niveau requis', 'Required level'), offer.niveau_requis ?? '—'],
    [CalendarDays, tr('Date limite', 'Deadline'), date(offer.date_limite, lang)],
  ]

  return (
    <div className={isStudent ? '' : 'mx-auto max-w-6xl px-4 py-10 sm:px-6'}>
      <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="size-4" />{tr('Retour', 'Back')}</button>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-start gap-4">
              <CompanyLogo name={offer.company.raison_sociale} className="size-14 text-base" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-2"><Badge color="green">{offer.domaine}</Badge>{offer.match && <MatchBadge score={offer.match.score} />}</div>
                <h1 className="mt-2 text-2xl font-semibold">{offer.titre}</h1>
                <Link to={`/entreprises/${offer.company.id}`} className="text-ink-soft hover:text-primary">{offer.company.raison_sociale}</Link>
              </div>
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {facts.map(([Icon, k, v]) => (
                <div key={k} className="flex gap-3 rounded-xl bg-surface-low p-3">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div><dt className="text-xs text-ink-soft">{k}</dt><dd className="text-sm font-medium">{v}</dd></div>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold">{tr('Description du stage', 'About the internship')}</h2>
            <p className="mt-3 whitespace-pre-line text-ink-soft">{offer.description}</p>
            {offer.competences?.length > 0 && (<>
              <h3 className="mt-6 text-sm font-semibold">{tr('Compétences recherchées', 'Skills wanted')}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {offer.competences.map((c) => {
                  const missing = offer.match?.competences_manquantes?.includes(c.toLowerCase())
                  return <Badge key={c} color={offer.match ? (missing ? 'gray' : 'green') : 'gray'}>{offer.match && !missing && <CheckCircle2 className="size-3" />}{c}</Badge>
                })}
              </div>
            </>)}
            {offer.filieres?.length > 0 && (<>
              <h3 className="mt-6 text-sm font-semibold">{tr('Filières visées', 'Target fields of study')}</h3>
              <p className="mt-1 text-sm text-ink-soft">{offer.filieres.join(', ')}</p>
            </>)}
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="p-5">
            {isStudent ? (offer.deja_postule ? (
              <div className="flex items-center gap-2 rounded-xl bg-primary-soft p-3 text-sm font-medium text-primary-dark"><CheckCircle2 className="size-5" />{tr('Vous avez déjà postulé', 'You already applied')}</div>
            ) : (
              <Button className="w-full" size="lg" icon={Send} onClick={() => setApplyOpen(true)}>{tr('Postuler', 'Apply')}</Button>
            )) : !user ? (
              <Button className="w-full" size="lg" to="/connexion" state={{ from: `/offres/${id}` }}>{tr('Se connecter pour postuler', 'Sign in to apply')}</Button>
            ) : <p className="text-sm text-ink-soft">{tr('Seuls les étudiants peuvent postuler.', 'Only students can apply.')}</p>}
            {isStudent && (
              <div className="mt-3 flex justify-between">
                <Button variant="ghost" size="sm" icon={Heart} onClick={fav} className={offer.favori ? 'text-secondary' : ''}>{offer.favori ? tr('Dans vos favoris', 'Saved') : tr('Ajouter aux favoris', 'Save')}</Button>
                <FlagButton type="offer" id={offer.id} />
              </div>
            )}
          </Card>

          {offer.match && (
            <Card className="p-5">
              <h2 className="font-semibold">{tr('Votre compatibilité', 'Your match')}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {[['competences', tr('Compétences', 'Skills'), 40], ['filiere', tr('Filière', 'Field of study'), 25], ['ville', tr('Ville / mode', 'City / mode'), 20], ['niveau', tr('Niveau', 'Level'), 15]].map(([k, l, max]) => (
                  <li key={k}>
                    <div className="flex justify-between"><span>{l}</span><span className="tabular-nums text-ink-soft">{Math.round(offer.match.details[k])} / {max}</span></div>
                    <div className="mt-1 h-1.5 rounded-full bg-surface-high"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${(offer.match.details[k] / max) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
              {offer.match.competences_manquantes.length > 0 && (
                <p className="mt-3 text-xs text-ink-soft">{tr('À développer : ', 'To develop: ')}{offer.match.competences_manquantes.join(', ')}</p>
              )}
            </Card>
          )}

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-semibold"><Building2 className="size-4 text-primary" />{offer.company.raison_sociale}</h2>
            {offer.company.description && <p className="mt-2 text-sm text-ink-soft">{offer.company.description}</p>}
            <div className="mt-4 border-t border-outline-soft pt-4"><Reliability data={offer.company.fiabilite} /></div>
            <Button variant="ghost" size="sm" to={`/entreprises/${offer.company.id}`} className="mt-3 -ml-3">{tr('Voir la fiche entreprise', 'View company page')}</Button>
          </Card>
        </aside>
      </div>

      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title={tr('Postuler à cette offre', 'Apply to this offer')}
        footer={<><Button variant="secondary" onClick={() => setApplyOpen(false)}>{tr('Annuler', 'Cancel')}</Button><Button loading={busy} icon={Send} onClick={apply}>{tr('Envoyer ma candidature', 'Send application')}</Button></>}>
        <p className="mb-4 text-sm text-ink-soft">{tr('Votre profil et votre CV seront transmis à', 'Your profile and CV will be shared with')} <strong>{offer.company.raison_sociale}</strong>.</p>
        <Field label={tr('Lettre de motivation (facultatif)', 'Cover letter (optional)')} hint={`${letter.length} / 5000`}>
          <textarea className="input min-h-40" value={letter} onChange={(e) => setLetter(e.target.value)} maxLength={5000}
            placeholder={tr('Présentez en quelques lignes votre motivation pour ce stage…', 'Briefly explain why you want this internship…')} />
        </Field>
      </Modal>
    </div>
  )
}
