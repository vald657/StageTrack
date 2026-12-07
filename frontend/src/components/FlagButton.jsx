import { Flag } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../context/I18nContext'
import { useToast } from '../context/ToastContext'
import { api, errorMessage } from '../lib/api'
import { Button, Field, Modal } from './ui'

/** Signaler une offre, une entreprise ou un utilisateur. */
export default function FlagButton({ type, id, className }) {
  const { tr } = useI18n()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [motif, setMotif] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const motifs = [
    tr('Offre trompeuse ou frauduleuse', 'Misleading or fraudulent offer'),
    tr('Indemnité non conforme', 'Stipend not as advertised'),
    tr('Comportement inapproprié', 'Inappropriate behaviour'),
    tr('Contenu inapproprié', 'Inappropriate content'),
    tr('Autre', 'Other'),
  ]

  const submit = async () => {
    setBusy(true)
    try {
      const { data } = await api.post('/flags', { type, id, motif: motif || motifs[0], description })
      toast.success(data.message)
      setOpen(false)
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  return (
    <>
      <Button variant="danger-ghost" size="sm" icon={Flag} className={className} onClick={() => setOpen(true)}>{tr('Signaler', 'Report')}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={tr('Signaler un problème', 'Report a problem')}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>{tr('Annuler', 'Cancel')}</Button><Button variant="danger" loading={busy} onClick={submit}>{tr('Envoyer le signalement', 'Send report')}</Button></>}>
        <div className="space-y-4">
          <Field label={tr('Motif', 'Reason')}>
            <select className="input" value={motif} onChange={(e) => setMotif(e.target.value)}>{motifs.map((m) => <option key={m}>{m}</option>)}</select>
          </Field>
          <Field label={tr('Détails (facultatif)', 'Details (optional)')}>
            <textarea className="input min-h-28" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} />
          </Field>
          <p className="text-xs text-ink-soft">{tr('Un administrateur examinera votre signalement. Vous serez notifié de sa décision.', 'An administrator will review your report and notify you of the outcome.')}</p>
        </div>
      </Modal>
    </>
  )
}
