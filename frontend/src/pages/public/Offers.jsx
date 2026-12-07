import { Search, SlidersHorizontal } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import OfferCard from '../../components/OfferCard'
import { Card, Empty, ErrorBox, PageHeader, Pagination, Spinner } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { errorMessage } from '../../lib/api'
import { toggleFavorite } from '../../lib/favorites'
import { label, MODES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

export default function Offers() {
  const { tr, lang } = useI18n()
  const { user } = useAuth()
  const toast = useToast()
  const isStudent = user?.role === 'student'
  const [params, setParams] = useSearchParams()
  const query = Object.fromEntries(params)
  if (isStudent && !query.sort) query.sort = 'match'

  const { data, loading, error, setData } = useFetch('/offers', { params: query })
  const { data: filters } = useFetch('/offers/filters')

  const set = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const onFav = async (offer) => {
    try {
      const favori = await toggleFavorite(offer)
      setData((d) => ({ ...d, data: d.data.map((o) => (o.id === offer.id ? { ...o, favori } : o)) }))
      toast.success(favori ? tr('Ajoutée aux favoris.', 'Saved.') : tr('Retirée des favoris.', 'Removed from saved.'))
    } catch (e) { toast.error(errorMessage(e)) }
  }

  return (
    <div className={isStudent ? '' : 'mx-auto max-w-7xl px-4 py-10 sm:px-6'}>
      <PageHeader eyebrow={tr('Opportunités', 'Opportunities')} title={tr('Trouvez votre prochain stage', 'Find your next internship')}>
        {isStudent
          ? tr('Les offres sont classées selon leur compatibilité avec votre profil.', 'Offers are ranked by how well they match your profile.')
          : tr('Connectez-vous en tant qu’étudiant pour voir votre score de compatibilité.', 'Sign in as a student to see your match score.')}
      </PageHeader>

      <Card className="mb-6 p-4">
        <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]" onSubmit={(e) => { e.preventDefault(); set('q', new FormData(e.currentTarget).get('q')) }}>
          <label className="relative">
            <span className="sr-only">{tr('Mot-clé', 'Keyword')}</span>
            <Search className="pointer-events-none absolute left-3 top-3 size-4 text-outline" />
            <input name="q" defaultValue={query.q} key={query.q} className="input pl-9" placeholder={tr('Poste, compétence, entreprise… (Entrée)', 'Role, skill, company… (Enter)')} />
          </label>
          <select className="input" value={query.domaine ?? ''} onChange={(e) => set('domaine', e.target.value)} aria-label={tr('Domaine', 'Field')}>
            <option value="">{tr('Tous les domaines', 'All fields')}</option>
            {filters?.domaines.map((v) => <option key={v}>{v}</option>)}
          </select>
          <select className="input" value={query.ville ?? ''} onChange={(e) => set('ville', e.target.value)} aria-label={tr('Ville', 'City')}>
            <option value="">{tr('Toutes les villes', 'All cities')}</option>
            {filters?.villes.map((v) => <option key={v}>{v}</option>)}
          </select>
          <select className="input" value={query.mode ?? ''} onChange={(e) => set('mode', e.target.value)} aria-label={tr('Mode', 'Mode')}>
            <option value="">{tr('Tous les modes', 'All modes')}</option>
            {filters?.modes.map((m) => <option key={m} value={m}>{label(MODES, m, lang)}</option>)}
          </select>
        </form>
      </Card>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">{data ? tr(`${data.total} offre(s) disponible(s)`, `${data.total} offer(s) available`) : ' '}</p>
        <label className="flex items-center gap-2 text-sm">
          <SlidersHorizontal className="size-4 text-outline" />
          <select className="input w-auto py-1.5" value={query.sort ?? 'recent'} onChange={(e) => set('sort', e.target.value)}>
            {isStudent && <option value="match">{tr('Meilleure compatibilité', 'Best match')}</option>}
            <option value="recent">{tr('Plus récentes', 'Most recent')}</option>
            <option value="indemnite">{tr('Indemnité la plus élevée', 'Highest stipend')}</option>
          </select>
        </label>
      </div>

      <ErrorBox>{error}</ErrorBox>
      {loading ? <Spinner /> : data?.data.length === 0 ? (
        <Card><Empty icon={Search} title={tr('Aucune offre ne correspond', 'No matching offers')}>{tr('Essayez d’élargir vos critères.', 'Try widening your search.')}</Empty></Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data?.data.map((o) => <OfferCard key={o.id} offer={o} onToggleFavorite={isStudent ? onFav : undefined} />)}
        </div>
      )}
      <Pagination meta={data} onPage={(p) => set('page', String(p))} />
    </div>
  )
}
