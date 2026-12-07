import { Award, Briefcase, Building2, Flag, GraduationCap, Hourglass, Timer, Users } from 'lucide-react'
import { BarList, Card, ErrorBox, PageHeader, Spinner, StatCard } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { label, STATUS } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

const toItems = (obj = {}) => Object.entries(obj).map(([k, v]) => ({ label: k, value: Number(v) }))

/** Fonctionnalité 7 : statistiques de la plateforme. */
export default function AdminDashboard() {
  const { tr, lang } = useI18n()
  const { data: s, loading, error } = useFetch('/admin/stats')
  if (loading) return <Spinner />
  if (error) return <ErrorBox>{error}</ErrorBox>
  const t = s.totaux

  const months = toItems(s.candidatures_par_mois)
  const maxMonth = Math.max(1, ...months.map((m) => m.value))

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={tr('Administration', 'Administration')} title={tr('Vue d’ensemble', 'Overview')}>
        {tr('Indicateurs de la plateforme et actions en attente.', 'Platform metrics and pending actions.')}
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Hourglass} label={tr('Entreprises à valider', 'Companies to approve')} value={t.entreprises_en_attente} tone={t.entreprises_en_attente ? 'amber' : 'green'} to="/admin/comptes?status=pending" />
        <StatCard icon={Briefcase} label={tr('Offres à modérer', 'Offers to moderate')} value={t.offres_en_attente} tone={t.offres_en_attente ? 'amber' : 'green'} to="/admin/offres" />
        <StatCard icon={Flag} label={tr('Signalements ouverts', 'Open flags')} value={t.signalements_ouverts} tone={t.signalements_ouverts ? 'red' : 'green'} to="/admin/signalements" />
        <StatCard icon={Timer} label={tr('Délai moyen de réponse', 'Avg. response time')} value={s.delai_moyen_reponse_jours != null ? `${s.delai_moyen_reponse_jours} ${tr('j', 'd')}` : '—'} hint={tr('des entreprises aux candidatures', 'from companies to applicants')} tone="blue" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label={tr('Étudiants', 'Students')} value={t.etudiants} hint={`${s.taux_placement_global} % ${tr('placés', 'placed')}`} to="/admin/comptes?role=student" />
        <StatCard icon={Building2} label={tr('Entreprises', 'Companies')} value={t.entreprises} to="/admin/comptes?role=company" />
        <StatCard icon={GraduationCap} label={tr('Stages en cours', 'Ongoing internships')} value={t.stages_en_cours} hint={`${t.candidatures} ${tr('candidatures au total', 'applications in total')}`} tone="blue" to="/admin/stages" />
        <StatCard icon={Award} label={tr('Attestations', 'Certificates')} value={t.attestations} hint={`${t.offres_publiees} ${tr('offres publiées', 'published offers')}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">{tr('Taux de placement par filière', 'Placement rate by field')}</h2>
          {s.placement_par_filiere.length ? (
            <BarList total={100} items={s.placement_par_filiere.map((f) => ({ label: f.filiere, value: f.taux, display: `${f.taux} % (${f.places}/${f.etudiants})` }))} />
          ) : <p className="text-sm text-ink-soft">—</p>}
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">{tr('Candidatures par mois', 'Applications per month')}</h2>
          {months.length ? (
            <div className="flex h-48 items-end gap-2">
              {months.map((m) => (
                <div key={m.label} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-xs tabular-nums text-ink-soft">{m.value}</span>
                  <div className="w-full rounded-t-md bg-primary" style={{ height: `${(m.value / maxMonth) * 140}px` }} />
                  <span className="text-[10px] text-outline">{m.label.slice(5)}/{m.label.slice(2, 4)}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-ink-soft">—</p>}
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">{tr('Offres publiées par domaine', 'Published offers by field')}</h2>
          <BarList items={toItems(s.offres_par_domaine)} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">{tr('Offres publiées par ville', 'Published offers by city')}</h2>
          <BarList items={toItems(s.offres_par_ville)} />
        </Card>
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold">{tr('Candidatures par statut', 'Applications by status')}</h2>
          <BarList items={toItems(s.candidatures_par_statut).map((i) => ({ ...i, label: label(STATUS, i.label, lang) }))} />
        </Card>
      </div>
    </div>
  )
}
