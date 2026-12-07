import { Banknote, Clock, GraduationCap, Heart, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '../context/I18nContext'
import { money, timeAgo } from '../lib/format'
import { label, MODES } from '../lib/labels'
import { Badge, Button, Card, CompanyLogo, MatchBadge } from './ui'

export default function OfferCard({ offer, onToggleFavorite }) {
  const { tr, lang } = useI18n()
  return (
    <Card className="flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-primary/40">
      <div className="flex items-start justify-between gap-3">
        <CompanyLogo name={offer.company?.raison_sociale} />
        <div className="flex flex-col items-end gap-1.5">
          <Badge color="green">{offer.domaine}</Badge>
          {offer.match && <MatchBadge score={offer.match.score} />}
        </div>
      </div>
      <Link to={`/offres/${offer.id}`} className="mt-4 font-semibold leading-snug hover:text-primary">{offer.titre}</Link>
      <p className="text-sm text-ink-soft">{offer.company?.raison_sociale}</p>
      <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
        <li className="flex items-center gap-2"><MapPin className="size-4 text-outline" />{offer.ville} · {label(MODES, offer.mode, lang)}</li>
        <li className="flex items-center gap-2"><Clock className="size-4 text-outline" />{offer.duree_mois} {tr('mois', 'months')}</li>
        {offer.niveau_requis && <li className="flex items-center gap-2"><GraduationCap className="size-4 text-outline" />{offer.niveau_requis}</li>}
        <li className="flex items-center gap-2"><Banknote className="size-4 text-outline" />
          <span className="font-medium text-ink">{offer.indemnite ? `${money(offer.indemnite, lang)} / ${tr('mois', 'month')}` : tr('Non rémunéré', 'Unpaid')}</span>
        </li>
      </ul>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-outline-soft pt-4 mt-5">
        <span className="text-xs text-outline">{timeAgo(offer.published_at, lang)}</span>
        <div className="flex items-center gap-1">
          {onToggleFavorite && (
            <button onClick={() => onToggleFavorite(offer)} className={`rounded-lg p-2 transition ${offer.favori ? 'text-secondary' : 'text-outline hover:text-secondary'}`}
              aria-label={offer.favori ? tr('Retirer des favoris', 'Remove from saved') : tr('Ajouter aux favoris', 'Save offer')} aria-pressed={offer.favori}>
              <Heart className={`size-5 ${offer.favori ? 'fill-current' : ''}`} />
            </button>
          )}
          <Button to={`/offres/${offer.id}`} size="sm">{tr('Voir', 'View')}</Button>
        </div>
      </div>
    </Card>
  )
}
