import { ArrowRight, Award, ClipboardCheck, MapPin, Search, Send, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import OfferCard from '../../components/OfferCard'
import { Button, Card, Spinner } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useFetch } from '../../lib/useFetch'

export default function Home() {
  const { tr } = useI18n()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [ville, setVille] = useState('')
  const [domaine, setDomaine] = useState('')
  const { data: offers, loading } = useFetch('/offers', { params: { per_page: 6 } })
  const { data: filters } = useFetch('/offers/filters')

  const search = (e) => {
    e.preventDefault()
    const params = new URLSearchParams(Object.entries({ q, ville, domaine }).filter(([, v]) => v))
    navigate(`/offres?${params}`)
  }

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-soft/70 to-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-24 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
              <ShieldCheck className="size-3.5" />{tr('Attestations vérifiables par QR code', 'QR-verifiable certificates')}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              {tr('Trouvez votre stage,', 'Find your internship,')}<br />
              <span className="text-primary">{tr('suivez-le jusqu’à l’attestation.', 'track it to your certificate.')}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-soft">
              {tr('Offres, candidatures, suivi hebdomadaire et attestation finale : étudiants et entreprises de Douala, Yaoundé et de tout le pays réunis dans un même espace.',
                'Offers, applications, weekly follow-up and final certificate: students and companies across Cameroon in one place.')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/offres" size="lg" icon={Search}>{tr('Explorer les offres', 'Browse offers')}</Button>
              <Button to="/inscription" size="lg" variant="secondary">{tr('Je recrute un stagiaire', 'I’m hiring an intern')}</Button>
            </div>
          </div>
          <HeroVisual tr={tr} />
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-14 max-w-6xl px-4 sm:px-6">
        <Card className="p-4 sm:p-5">
          <form onSubmit={search} className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end">
            <label><span className="label">{tr('Mot-clé / compétence', 'Keyword / skill')}</span>
              <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr('Poste, technologie, entreprise…', 'Role, technology, company…')} /></label>
            <label><span className="label">{tr('Ville', 'City')}</span>
              <select className="input" value={ville} onChange={(e) => setVille(e.target.value)}>
                <option value="">{tr('Toutes les villes', 'All cities')}</option>
                {filters?.villes.map((v) => <option key={v}>{v}</option>)}
              </select></label>
            <label><span className="label">{tr('Domaine', 'Field')}</span>
              <select className="input" value={domaine} onChange={(e) => setDomaine(e.target.value)}>
                <option value="">{tr('Tous les domaines', 'All fields')}</option>
                {filters?.domaines.map((v) => <option key={v}>{v}</option>)}
              </select></label>
            <Button type="submit" size="lg" icon={Search}>{tr('Rechercher', 'Search')}</Button>
          </form>
        </Card>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{tr('Opportunités récentes', 'Latest opportunities')}</p>
            <h2 className="mt-1 text-2xl font-semibold">{tr('Offres de stage à la une', 'Featured internship offers')}</h2>
          </div>
          <Link to="/offres" className="flex items-center gap-1 text-sm font-medium text-primary">{tr('Toutes les offres', 'All offers')}<ArrowRight className="size-4" /></Link>
        </div>
        {loading ? <Spinner /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{offers?.data.map((o) => <OfferCard key={o.id} offer={o} />)}</div>
        )}
      </section>

      <section className="bg-surface-low">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <p className="eyebrow text-center">{tr('Processus simplifié', 'How it works')}</p>
          <h2 className="mt-1 text-center text-2xl font-semibold">{tr('De la candidature à l’attestation', 'From application to certificate')}</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              [Send, tr('Postulez', 'Apply'), tr('Complétez votre profil : les offres sont classées selon votre filière, votre niveau, votre ville et vos compétences.', 'Complete your profile: offers are ranked by field of study, level, city and skills.')],
              [ClipboardCheck, tr('Suivez votre stage', 'Track your internship'), tr('Déposez un rapport chaque semaine ; votre tuteur le valide ou vous demande des précisions.', 'Submit a report every week; your supervisor approves it or asks for details.')],
              [Award, tr('Recevez votre attestation', 'Get your certificate'), tr('En fin de stage, une attestation PDF avec QR code vérifiable par n’importe quel employeur.', 'At the end, a PDF certificate with a QR code any employer can verify.')],
            ].map(([Icon, title, text], i) => (
              <Card key={title} className="p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary text-white"><Icon className="size-5" /></span>
                  <span className="text-sm font-semibold text-outline">0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/** Illustration : aperçu d'un suivi de stage (pas de photo externe). */
function HeroVisual({ tr }) {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <Card className="rotate-1 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-soft">{tr('Stage en cours', 'Ongoing internship')}</p>
            <p className="font-semibold">{tr('Développeur Full-Stack', 'Full-Stack Developer')}</p>
            <p className="flex items-center gap-1 text-sm text-ink-soft"><MapPin className="size-3.5" />Douala</p>
          </div>
          <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">{tr('Semaine', 'Week')} 6 / 26</span>
        </div>
        <ul className="mt-5 space-y-2">
          {[[1, 'valide'], [2, 'valide'], [3, 'valide'], [4, 'soumis']].map(([w, s]) => (
            <li key={w} className="flex items-center justify-between rounded-xl bg-surface-low px-3 py-2 text-sm">
              <span>{tr('Rapport semaine', 'Week report')} {w}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s === 'valide' ? 'bg-primary-soft text-primary-dark' : 'bg-accent-soft text-accent-ink'}`}>{s === 'valide' ? tr('Validé', 'Approved') : tr('À valider', 'To review')}</span>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="absolute -bottom-10 -left-2 hidden -rotate-2 items-center gap-3 p-4 sm:flex">
        <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent-ink"><Award className="size-5" /></span>
        <span className="text-sm"><span className="block font-semibold">{tr('Attestation émise', 'Certificate issued')}</span><span className="text-ink-soft">ST-2026-…</span></span>
      </Card>
    </div>
  )
}
