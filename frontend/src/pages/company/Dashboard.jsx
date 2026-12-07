import { Briefcase, CalendarClock, ClipboardCheck, Hourglass, Inbox, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import Reliability from '../../components/Reliability'
import { Avatar, Button, Card, MatchBadge, PageHeader, StatCard, StatusBadge } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { dateTime, timeAgo } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

export default function CompanyDashboard() {
  const { user } = useAuth()
  const { tr, lang } = useI18n()
  const validated = user.company_validated
  const { data: profile } = useFetch('/company/profile')
  const { data: offers } = useFetch('/company/offers', { enabled: validated })
  const { data: kanban } = useFetch('/company/applications', { enabled: validated })
  const { data: interns } = useFetch('/internships', { params: { statut: 'en_cours' }, enabled: validated })
  const { data: interviews } = useFetch('/interviews', { enabled: validated })

  if (!validated) {
    return (
      <>
        <PageHeader eyebrow={user.company?.raison_sociale} title={tr('Compte en cours de validation', 'Account under review')} />
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-accent-soft text-accent-ink"><Hourglass className="size-7" /></span>
          <p className="max-w-lg text-ink-soft">{tr('Un administrateur vérifie les informations de votre entreprise. Vous recevrez un e-mail dès la validation ; vous pourrez alors publier des offres. En attendant, complétez votre profil.', 'An administrator is reviewing your company. You will get an email once approved and can then publish offers. Meanwhile, complete your profile.')}</p>
          <Button to="/entreprise/profil">{tr('Compléter le profil', 'Complete profile')}</Button>
        </Card>
      </>
    )
  }

  const cols = kanban?.colonnes ?? {}
  const count = (k) => cols[k]?.candidatures.length ?? 0
  const fresh = cols.recue?.candidatures ?? []
  const published = offers?.data.filter((o) => o.statut === 'publiee').length ?? 0
  const toReview = interns?.data.reduce((s, i) => s + i.rapports_a_valider, 0) ?? 0
  const upcoming = (interviews ?? []).filter((i) => i.statut === 'confirme' && new Date(i.scheduled_at) > new Date())

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={tr('Espace recruteur', 'Recruiter area')} title={user.company?.raison_sociale}
        actions={<Button to="/entreprise/offres/nouvelle" icon={Plus}>{tr('Publier une offre', 'Post an offer')}</Button>}>
        {tr('Vue d’ensemble de vos recrutements et de vos stagiaires.', 'Overview of your recruiting and interns.')}
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Briefcase} label={tr('Offres publiées', 'Published offers')} value={published} hint={`${offers?.total ?? 0} ${tr('au total', 'in total')}`} to="/entreprise/offres" />
        <StatCard icon={Inbox} label={tr('Nouvelles candidatures', 'New applications')} value={count('recue')} hint={`${count('preselectionnee')} ${tr('présélectionnées', 'shortlisted')}`} tone="blue" to="/entreprise/candidatures" />
        <StatCard icon={CalendarClock} label={tr('Entretiens', 'Interviews')} value={upcoming.length} hint={tr('confirmés à venir', 'confirmed, upcoming')} tone="amber" to="/entreprise/entretiens" />
        <StatCard icon={ClipboardCheck} label={tr('Rapports à valider', 'Reports to review')} value={toReview} hint={`${interns?.total ?? 0} ${tr('stagiaire(s) en cours', 'active intern(s)')}`} tone={toReview ? 'red' : 'green'} to="/entreprise/stages" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <div className="flex items-center justify-between border-b border-outline-soft px-5 py-4">
            <h2 className="font-semibold">{tr('Candidatures à traiter', 'Applications to process')}</h2>
            <Link to="/entreprise/candidatures" className="text-sm font-medium text-primary">{tr('Ouvrir le kanban', 'Open board')}</Link>
          </div>
          {fresh.length === 0 ? <p className="p-5 text-sm text-ink-soft">{tr('Aucune nouvelle candidature.', 'No new applications.')}</p> : (
            <ul className="divide-y divide-outline-soft">
              {fresh.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <Link to={`/entreprise/candidatures/${a.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-low">
                    <Avatar name={a.student.user.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{a.student.user.name}</span>
                      <span className="block truncate text-sm text-ink-soft">{a.offer.titre} · {timeAgo(a.created_at, lang)}</span>
                    </span>
                    <MatchBadge score={a.match} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <aside className="space-y-6">
          {profile?.fiabilite && <Card className="p-5"><Reliability data={profile.fiabilite} /></Card>}
          {upcoming.length > 0 && (
            <Card className="p-5">
              <p className="mb-3 font-semibold">{tr('Prochains entretiens', 'Next interviews')}</p>
              <ul className="space-y-3">
                {upcoming.slice(0, 3).map((i) => (
                  <li key={i.id} className="rounded-xl border-l-4 border-accent bg-surface-low p-3">
                    <p className="text-sm font-medium">{i.application.student.user.name}</p>
                    <p className="text-xs text-ink-soft">{dateTime(i.scheduled_at, lang)}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card className="p-5">
            <p className="mb-3 font-semibold">{tr('Mes offres', 'My offers')}</p>
            <ul className="space-y-3">
              {offers?.data.slice(0, 5).map((o) => (
                <li key={o.id} className="flex items-start justify-between gap-2">
                  <Link to={`/entreprise/offres/${o.id}`} className="min-w-0 truncate text-sm font-medium hover:text-primary">{o.titre}</Link>
                  <StatusBadge status={o.statut} />
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  )
}
