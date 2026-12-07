import { Award, Download, ExternalLink, QrCode } from 'lucide-react'
import { Badge, Button, Card, Empty, PageHeader, Spinner } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { download, errorMessage } from '../../lib/api'
import { date } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

/** Chemin local de la page de vérification à partir de l'URL complète renvoyée par l'API. */
const verifyPath = (url) => {
  try { const u = new URL(url); return u.pathname + u.search } catch { return url }
}

export default function StudentCertificates() {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const { data, loading } = useFetch('/me/certificates')

  const get = (c) => download(`/certificates/${c.id}/download`, `attestation-${c.reference}.pdf`).catch((e) => toast.error(errorMessage(e)))

  return (
    <>
      <PageHeader eyebrow={tr('Attestations', 'Certificates')} title={tr('Mes attestations de stage', 'My internship certificates')}>
        {tr('Chaque attestation porte un QR code : un employeur la vérifie en le scannant.', 'Each certificate carries a QR code employers can scan to verify it.')}
      </PageHeader>
      {loading ? <Spinner /> : !data?.length ? (
        <Card><Empty icon={Award} title={tr('Aucune attestation', 'No certificate yet')}>{tr('Elle est émise automatiquement quand l’entreprise confirme la fin de votre stage.', 'It is issued automatically when the company confirms the end of your internship.')}</Empty></Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {data.map((c) => {
            const i = c.internship
            return (
              <Card key={c.id} className="overflow-hidden">
                <div className="flex items-start justify-between gap-4 border-b border-outline-soft bg-primary-soft/40 p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">{tr('Attestation de stage', 'Internship certificate')}</p>
                    <p className="mt-1 font-semibold">{i.application.offer.titre}</p>
                    <p className="text-sm text-ink-soft">{i.application.offer.company.raison_sociale}</p>
                  </div>
                  <QrCode className="size-10 text-primary-dark" />
                </div>
                <dl className="grid grid-cols-2 gap-3 p-5 text-sm">
                  <div><dt className="text-ink-soft">{tr('Référence', 'Reference')}</dt><dd className="font-mono font-medium">{c.reference}</dd></div>
                  <div><dt className="text-ink-soft">{tr('Émise le', 'Issued on')}</dt><dd className="font-medium">{date(c.issued_at, lang)}</dd></div>
                  <div><dt className="text-ink-soft">{tr('Période', 'Period')}</dt><dd className="font-medium">{date(i.date_debut, lang)} → {date(i.date_fin, lang)}</dd></div>
                  <div><dt className="text-ink-soft">{tr('Évaluation', 'Evaluation')}</dt><dd className="font-medium">{i.evaluation ? `${i.evaluation.note_globale} / 5` : '—'}</dd></div>
                </dl>
                <div className="flex flex-wrap items-center gap-2 border-t border-outline-soft px-5 py-4">
                  {c.revoked_at ? <Badge color="red">{tr('Révoquée', 'Revoked')}</Badge> : <Badge color="green">{tr('Valide', 'Valid')}</Badge>}
                  <div className="flex-1" />
                  {c.verification_url && <Button size="sm" variant="secondary" icon={ExternalLink} to={verifyPath(c.verification_url)}>{tr('Vérification', 'Verification')}</Button>}
                  <Button size="sm" icon={Download} onClick={() => get(c)}>PDF</Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
