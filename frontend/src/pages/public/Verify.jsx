import { BadgeCheck, CircleX, ShieldAlert } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Card, Spinner } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { date } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

/** Page ouverte par le QR code de l'attestation (fonctionnalité 10). */
export default function Verify() {
  const { reference } = useParams()
  const [params] = useSearchParams()
  const { tr, lang } = useI18n()
  const { data, loading, error } = useFetch(`/certificates/verify/${encodeURIComponent(reference)}`, { params: { s: params.get('s') ?? '' } })

  if (loading) return <Spinner className="py-32" />

  const valid = data?.valide
  const revoked = data && !data.valide
  const Icon = valid ? BadgeCheck : revoked ? ShieldAlert : CircleX
  const tone = valid ? 'bg-primary-soft text-primary' : revoked ? 'bg-accent-soft text-accent-ink' : 'bg-secondary-soft text-secondary'

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:py-20">
      <Card className="overflow-hidden">
        <div className={`flex flex-col items-center px-6 py-8 text-center ${tone}`}>
          <Icon className="size-14" />
          <h1 className="mt-3 text-xl font-semibold">
            {valid ? tr('Attestation authentique', 'Authentic certificate') : revoked ? tr('Attestation révoquée', 'Revoked certificate') : tr('Attestation non reconnue', 'Certificate not recognised')}
          </h1>
          <p className="mt-1 text-sm opacity-90">{data?.message ?? error}</p>
        </div>
        {data && (
          <dl className="divide-y divide-outline-soft px-6">
            {[
              [tr('Référence', 'Reference'), data.reference],
              [tr('Stagiaire', 'Intern'), data.etudiant],
              [tr('Entreprise', 'Company'), data.entreprise],
              [tr('Intitulé du stage', 'Internship title'), data.intitule],
              [tr('Période', 'Period'), `${date(data.date_debut, lang)} → ${date(data.date_fin, lang)}`],
              [tr('Émise le', 'Issued on'), date(data.emise_le, lang)],
              data.revoquee_le && [tr('Révoquée le', 'Revoked on'), date(data.revoquee_le, lang)],
            ].filter(Boolean).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-ink-soft">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
            ))}
          </dl>
        )}
        <p className="border-t border-outline-soft px-6 py-4 text-center text-xs text-outline">
          {tr('Vérification effectuée par StageTrack. Seules les informations nécessaires sont affichées.', 'Verified by StageTrack. Only the necessary information is shown.')}
        </p>
      </Card>
    </div>
  )
}
