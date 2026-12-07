import { UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '../context/I18nContext'
import { date } from '../lib/format'
import { Badge, Button, Card, CompanyLogo, StatusBadge } from './ui'

/**
 * Liste de stages partagée (étudiant, entreprise, admin).
 * profileBase : préfixe du lien vers la fiche candidature du stagiaire (espace entreprise).
 */
export default function InternshipList({ items, base, showStudent, profileBase }) {
  const { tr, lang } = useI18n()
  return (
    <Card className="divide-y divide-outline-soft">
      {items.map((i) => {
        const name = showStudent ? i.application.student.user.name : i.application.offer.titre
        return (
          <div key={i.id} className="flex flex-wrap items-center gap-4 p-5">
            <CompanyLogo name={showStudent ? i.application.student.user.name : i.application.offer.company.raison_sociale} />
            <div className="min-w-0 flex-1">
              {profileBase
                ? <Link to={`${profileBase}/${i.application_id}`} className="font-semibold hover:text-primary">{name}</Link>
                : <p className="font-semibold">{name}</p>}
              <p className="text-sm text-ink-soft">
                {showStudent ? i.application.offer.titre : i.application.offer.company.raison_sociale} · {date(i.date_debut, lang)} → {date(i.date_fin, lang)}
              </p>
              <p className="text-xs text-outline">{i.weekly_reports_count} {tr('rapport(s)', 'report(s)')}</p>
            </div>
            {i.rapports_a_valider > 0 && <Badge color="amber">{i.rapports_a_valider} {tr('à valider', 'to review')}</Badge>}
            <StatusBadge status={i.statut} />
            <div className="flex gap-2">
              {profileBase && <Button size="sm" variant="secondary" icon={UserRound} to={`${profileBase}/${i.application_id}`}>{tr('Profil', 'Profile')}</Button>}
              <Button size="sm" to={`${base}/${i.id}`}>{tr('Suivi', 'Follow-up')}</Button>
            </div>
          </div>
        )
      })}
    </Card>
  )
}
