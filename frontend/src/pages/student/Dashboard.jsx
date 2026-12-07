import { ArrowRight, Award, CalendarClock, ClipboardCheck, FileText, Search, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import OfferCard from '../../components/OfferCard'
import { Button, Card, ProgressRing, StatCard, StatusBadge } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { dateTime } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

export default function StudentDashboard() {
  const { user } = useAuth()
  const { tr, lang } = useI18n()
  const { data: apps } = useFetch('/me/applications')
  const { data: reco } = useFetch('/offers/recommended')
  const { data: internships } = useFetch('/internships', { params: { statut: 'en_cours' } })
  const { data: interviews } = useFetch('/interviews')
  const { data: certs } = useFetch('/me/certificates')

  const profile = user.student_profile ?? {}
  const c = apps?.compteurs ?? {}
  const active = (c.recue ?? 0) + (c.preselectionnee ?? 0) + (c.entretien ?? 0)
  const current = internships?.data?.[0]
  const now = new Date()
  const upcoming = (interviews ?? []).filter((i) => i.statut === 'propose' || (i.statut === 'confirme' && new Date(i.scheduled_at) > now))

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl bg-primary-dark px-6 py-8 text-white sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            {profile.filiere && <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">{[profile.etablissement, profile.filiere, profile.niveau].filter(Boolean).join(' · ')}</span>}
            <h1 className="mt-3 text-3xl font-semibold">{tr('Bonjour', 'Hello')}, {user.name.split(' ')[0]} 👋</h1>
            <p className="mt-2 max-w-xl text-white/80">
              {tr(`Vous avez ${active} candidature(s) en cours et ${upcoming.length} entretien(s) à venir.`, `You have ${active} active application(s) and ${upcoming.length} upcoming interview(s).`)}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button to="/profil" variant="secondary" icon={Upload}>{tr('Gérer mon CV & profil', 'Manage CV & profile')}</Button>
            <Button to="/offres" variant="accent" icon={Search}>{tr('Explorer les offres', 'Browse offers')}</Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FileText} label={tr('Candidatures', 'Applications')} value={active} hint={tr('en cours', 'in progress')} to="/candidatures" />
        <StatCard icon={CalendarClock} label={tr('Entretiens', 'Interviews')} value={upcoming.length} hint={tr('à venir ou à planifier', 'upcoming or to schedule')} tone="amber" to="/entretiens" />
        <StatCard icon={ClipboardCheck} label={tr('Stage', 'Internship')} value={current ? 1 : 0} hint={current ? current.application.offer.company.raison_sociale : tr('aucun stage actif', 'no active internship')} tone="blue" to="/stages" />
        <StatCard icon={Award} label={tr('Attestations', 'Certificates')} value={certs?.length ?? 0} hint={tr('disponibles', 'available')} to="/attestations" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <ProgressRing value={user.profile_completion ?? 0} />
            <div className="flex-1">
              <p className="font-semibold">{tr('Complétude du profil', 'Profile completion')}</p>
              <p className="text-sm text-ink-soft">{tr('Un profil complet (compétences, CV, ville) améliore votre score de compatibilité.', 'A complete profile (skills, CV, city) improves your match score.')}</p>
            </div>
            <Button to="/profil" variant="secondary" size="sm">{tr('Compléter', 'Complete')}</Button>
          </Card>

          <div>
            <div className="mb-3 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-semibold">{tr('Offres recommandées pour vous', 'Recommended for you')}</h2>
                <p className="text-sm text-ink-soft">{tr('Basées sur votre filière, votre niveau, votre ville et vos compétences.', 'Based on your field, level, city and skills.')}</p>
              </div>
              <Link to="/offres" className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary">{tr('Voir tout', 'See all')}<ArrowRight className="size-4" /></Link>
            </div>
            {reco?.length === 0 ? (
              <Card className="p-6 text-sm text-ink-soft">{tr('Aucune nouvelle offre compatible à plus de 40 % (hors offres déjà postulées). Complétez vos compétences ou parcourez le catalogue.', 'No new offer above 40% match (excluding ones you applied to). Add skills or browse the catalogue.')}</Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">{reco?.slice(0, 4).map((o) => <OfferCard key={o.id} offer={o} />)}</div>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          {current && (
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{tr('Stage en cours', 'Ongoing internship')}</p>
              <p className="mt-1 font-semibold">{current.application.offer.titre}</p>
              <p className="text-sm text-ink-soft">{current.application.offer.company.raison_sociale}</p>
              <p className="mt-3 text-sm">{current.weekly_reports_count} {tr('rapport(s) soumis', 'report(s) submitted')}</p>
              <Button to={`/stages/${current.id}`} className="mt-4 w-full" icon={ClipboardCheck}>{tr('Rédiger mon rapport', 'Write my report')}</Button>
            </Card>
          )}
          {upcoming.length > 0 && (
            <Card className="p-5">
              <p className="mb-3 font-semibold">{tr('Entretiens', 'Interviews')}</p>
              <ul className="space-y-3">
                {upcoming.slice(0, 3).map((i) => (
                  <li key={i.id} className="rounded-xl border-l-4 border-accent bg-surface-low p-3">
                    <StatusBadge status={i.statut} />
                    <p className="mt-1 text-sm font-medium">{i.application.offer.company.raison_sociale}</p>
                    <p className="text-xs text-ink-soft">{i.scheduled_at ? dateTime(i.scheduled_at, lang) : tr('Choisissez un créneau', 'Pick a slot')}</p>
                  </li>
                ))}
              </ul>
              <Button to="/entretiens" variant="ghost" size="sm" className="mt-2 -ml-3">{tr('Gérer mes entretiens', 'Manage interviews')}</Button>
            </Card>
          )}
          <Card className="p-5">
            <p className="mb-3 font-semibold">{tr('Dernières candidatures', 'Latest applications')}</p>
            <ul className="space-y-3">
              {apps?.candidatures.slice(0, 4).map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-2">
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{a.offer.titre}</span><span className="text-xs text-ink-soft">{a.offer.company.raison_sociale}</span></span>
                  <StatusBadge status={a.statut} />
                </li>
              ))}
              {apps?.candidatures.length === 0 && <li className="text-sm text-ink-soft">{tr('Aucune candidature.', 'No applications yet.')}</li>}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  )
}
