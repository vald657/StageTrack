import { Clock, MessageSquareReply, ShieldAlert, Star } from 'lucide-react'
import { useI18n } from '../context/I18nContext'

/** Score de fiabilité d'une entreprise (fonctionnalité 8). */
export default function Reliability({ data }) {
  const { tr } = useI18n()
  if (!data) return null
  const color = data.score >= 75 ? 'text-primary' : data.score >= 50 ? 'text-accent-ink' : 'text-secondary'
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className={`text-3xl font-semibold ${color}`}>{data.score}</span>
        <span className="text-sm text-ink-soft">/ 100 · {tr('score de fiabilité', 'reliability score')}</span>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <li className="flex items-center gap-2"><Clock className="size-4 text-outline" />{data.delai_moyen_reponse_jours != null ? tr(`Répond en ${data.delai_moyen_reponse_jours} j`, `Replies in ${data.delai_moyen_reponse_jours} d`) : tr('Pas encore d’historique', 'No history yet')}</li>
        <li className="flex items-center gap-2"><MessageSquareReply className="size-4 text-outline" />{data.taux_reponse != null ? tr(`${data.taux_reponse} % de réponses`, `${data.taux_reponse}% reply rate`) : '—'}</li>
        <li className="flex items-center gap-2"><Star className="size-4 text-outline" />{data.note_moyenne != null ? `${data.note_moyenne} / 5 (${data.nombre_avis} ${tr('avis', 'reviews')})` : tr('Aucun avis', 'No reviews')}</li>
        <li className="flex items-center gap-2"><ShieldAlert className="size-4 text-outline" />{data.signalements_fondes} {tr('signalement(s) fondé(s)', 'upheld report(s)')}</li>
      </ul>
    </div>
  )
}
