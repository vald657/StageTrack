import { ExternalLink, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import Reliability from '../../components/Reliability'
import { Badge, Button, Card, ErrorBox, Field, PageHeader, Spinner } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage, fieldErrors } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'

const FIELDS = ['raison_sociale', 'secteur', 'ville', 'adresse', 'site_web', 'description']

export default function CompanyProfile() {
  const { tr } = useI18n()
  const { refresh } = useAuth()
  const toast = useToast()
  const { data, loading, error } = useFetch('/company/profile')
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data) setForm(Object.fromEntries(FIELDS.map((k) => [k, data[k] ?? ''])))
  }, [data])

  if (error) return <ErrorBox>{error}</ErrorBox>
  if (loading || !form) return <Spinner />
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({})
    try {
      await api.put('/company/profile', Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' && k !== 'raison_sociale' ? null : v])))
      refresh()
      toast.success(tr('Profil enregistré.', 'Profile saved.'))
    } catch (err) { setErrors(fieldErrors(err)); toast.error(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <>
      <PageHeader eyebrow={tr('Entreprise', 'Company')} title={tr('Profil de l’entreprise', 'Company profile')}
        actions={data.validated_at && <Button variant="secondary" icon={ExternalLink} to={`/entreprises/${data.id}`}>{tr('Page publique', 'Public page')}</Button>}>
        {tr('Ces informations apparaissent sur vos offres et sur votre page publique.', 'Shown on your offers and public page.')}
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="p-6">
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={tr('Raison sociale', 'Company name')} error={errors.raison_sociale}><input className="input" required value={form.raison_sociale} onChange={set('raison_sociale')} /></Field>
              <Field label={tr('Secteur', 'Industry')} error={errors.secteur}><input className="input" value={form.secteur} onChange={set('secteur')} /></Field>
              <Field label={tr('Ville', 'City')} error={errors.ville}><input className="input" value={form.ville} onChange={set('ville')} /></Field>
              <Field label={tr('Site web', 'Website')} error={errors.site_web}><input type="url" className="input" value={form.site_web} onChange={set('site_web')} placeholder="https://" /></Field>
            </div>
            <Field label={tr('Adresse', 'Address')} error={errors.adresse}><input className="input" value={form.adresse} onChange={set('adresse')} /></Field>
            <Field label={tr('Présentation', 'About')} error={errors.description}><textarea className="input min-h-36" value={form.description} onChange={set('description')} /></Field>
            <Button type="submit" icon={Save} loading={busy}>{tr('Enregistrer', 'Save')}</Button>
          </form>
        </Card>
        <aside className="space-y-6">
          <Card className="p-5">
            <p className="font-semibold">{tr('Statut du compte', 'Account status')}</p>
            <div className="mt-2">{data.validated_at ? <Badge color="green">{tr('Validé', 'Approved')}</Badge> : <Badge color="amber">{tr('En attente de validation', 'Awaiting approval')}</Badge>}</div>
          </Card>
          {data.fiabilite && <Card className="p-5"><Reliability data={data.fiabilite} /></Card>}
        </aside>
      </div>
    </>
  )
}
