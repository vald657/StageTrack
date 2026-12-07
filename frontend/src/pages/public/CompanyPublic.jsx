import { Globe, MapPin, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import FlagButton from '../../components/FlagButton'
import Reliability from '../../components/Reliability'
import { Badge, Card, CompanyLogo, Empty, ErrorBox, Spinner } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { date, money } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

export default function CompanyPublic() {
  const { id } = useParams()
  const { tr, lang } = useI18n()
  const { user } = useAuth()
  const { data: c, loading, error } = useFetch(`/companies/${id}`)

  if (loading) return <Spinner />
  if (error) return <div className="mx-auto max-w-3xl p-6"><ErrorBox>{error}</ErrorBox></div>

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-start gap-4">
          <CompanyLogo name={c.raison_sociale} className="size-16 text-lg" />
          <div className="flex-1">
            <h1 className="text-2xl font-semibold">{c.raison_sociale}</h1>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
              {c.secteur && <Badge color="green">{c.secteur}</Badge>}
              {c.ville && <span className="flex items-center gap-1"><MapPin className="size-4" />{c.adresse ?? c.ville}</span>}
              {c.site_web && <a href={c.site_web} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary"><Globe className="size-4" />{tr('Site web', 'Website')}</a>}
            </p>
          </div>
          {user && user.role !== 'admin' && <FlagButton type="company" id={c.id} />}
        </div>
        {c.description && <p className="mt-4 text-ink-soft">{c.description}</p>}
        <div className="mt-6 border-t border-outline-soft pt-5"><Reliability data={c.fiabilite} /></div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-semibold">{tr('Offres ouvertes', 'Open offers')}</h2>
          {c.offres.length === 0 ? <Empty title={tr('Aucune offre ouverte', 'No open offers')} /> : (
            <ul className="mt-3 divide-y divide-outline-soft">
              {c.offres.map((o) => (
                <li key={o.id} className="py-3">
                  <Link to={`/offres/${o.id}`} className="font-medium hover:text-primary">{o.titre}</Link>
                  <p className="text-sm text-ink-soft">{o.ville} · {o.duree_mois} {tr('mois', 'months')}{o.indemnite ? ` · ${money(o.indemnite, lang)}` : ''}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold">{tr('Avis d’anciens stagiaires', 'Former interns’ reviews')}</h2>
          {c.avis.length === 0 ? <Empty icon={Star} title={tr('Aucun avis pour le moment', 'No reviews yet')} /> : (
            <ul className="mt-3 space-y-3">
              {c.avis.map((a, i) => (
                <li key={i} className="rounded-xl bg-surface-low p-3">
                  <p className="text-accent-ink">{'★'.repeat(a.note)}<span className="text-outline-soft">{'★'.repeat(5 - a.note)}</span></p>
                  {a.commentaire && <p className="mt-1 text-sm">{a.commentaire}</p>}
                  <p className="mt-1 text-xs text-outline">{date(a.created_at, lang)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
