import { Download, FileUp, Save } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, ErrorBox, Field, PageHeader, ProgressRing, Spinner, TagInput } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, download, errorMessage, fieldErrors } from '../../lib/api'
import { useFetch } from '../../lib/useFetch'

export default function StudentProfile() {
  const { tr } = useI18n()
  const { refresh } = useAuth()
  const toast = useToast()
  const { data, loading, error, setData } = useFetch('/me/profile')
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data && !form) setForm({ ...data, competences: data.competences ?? [] })
  }, [data, form])

  if (error) return <ErrorBox>{error}</ErrorBox>
  if (loading || !form) return <Spinner />
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({})
    try {
      const { filiere, niveau, ville, etablissement, bio, competences } = form
      const { data: d } = await api.put('/me/profile', { filiere, niveau, ville, etablissement, bio, competences })
      setData(d); refresh()
      toast.success(tr('Profil enregistré.', 'Profile saved.'))
    } catch (err) { setErrors(fieldErrors(err)); toast.error(errorMessage(err)) } finally { setBusy(false) }
  }

  const uploadCv = async (file) => {
    if (!file) return
    const body = new FormData()
    body.append('cv', file)
    setUploading(true)
    try {
      const { data: d } = await api.post('/me/cv', body)
      setData({ ...data, has_cv: true, completion: d.completion ?? data.completion }); refresh()
      toast.success(tr('CV mis à jour.', 'CV updated.'))
    } catch (e) { toast.error(errorMessage(e)) } finally { setUploading(false); fileRef.current.value = '' }
  }

  return (
    <>
      <PageHeader eyebrow={tr('Mon profil', 'My profile')} title={tr('Profil & CV', 'Profile & CV')}>
        {tr('Ces informations sont transmises aux entreprises et servent à calculer votre compatibilité avec les offres.', 'This information is shared with companies and used to compute your match with offers.')}
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="p-6">
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={tr('Filière', 'Field of study')} error={errors.filiere}><input className="input" value={form.filiere ?? ''} onChange={set('filiere')} /></Field>
              <Field label={tr('Niveau', 'Level')} error={errors.niveau}><input className="input" value={form.niveau ?? ''} onChange={set('niveau')} placeholder="Licence 3, Master 1…" /></Field>
              <Field label={tr('Établissement', 'School')} error={errors.etablissement}><input className="input" value={form.etablissement ?? ''} onChange={set('etablissement')} /></Field>
              <Field label={tr('Ville', 'City')} error={errors.ville}><input className="input" value={form.ville ?? ''} onChange={set('ville')} /></Field>
            </div>
            <Field label={tr('Compétences', 'Skills')} error={errors.competences}
              hint={tr('Entrée ou virgule pour ajouter. Elles comptent pour 40 % du score de compatibilité.', 'Press Enter or comma to add. Skills are 40% of the match score.')}>
              <TagInput value={form.competences} onChange={(competences) => setForm({ ...form, competences })} placeholder="PHP, React, Excel…" />
            </Field>
            <Field label={tr('Présentation', 'About me')} error={errors.bio}><textarea className="input min-h-28" value={form.bio ?? ''} onChange={set('bio')} maxLength={2000} /></Field>
            <Button type="submit" icon={Save} loading={busy}>{tr('Enregistrer', 'Save')}</Button>
          </form>
        </Card>
        <div className="space-y-6">
          <Card className="flex items-center gap-4 p-5">
            <ProgressRing value={data.completion ?? 0} />
            <p className="text-sm text-ink-soft">{tr('Profil complété', 'Profile completed')}</p>
          </Card>
          <Card className="p-5">
            <p className="font-semibold">{tr('Curriculum vitae', 'Résumé / CV')}</p>
            <p className="mt-1 text-sm text-ink-soft">{data.has_cv ? tr('Votre CV est en ligne.', 'Your CV is uploaded.') : tr('Aucun CV pour l’instant (PDF, 5 Mo max).', 'No CV yet (PDF, 5 MB max).')}</p>
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => uploadCv(e.target.files[0])} />
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" icon={FileUp} loading={uploading} onClick={() => fileRef.current.click()}>{data.has_cv ? tr('Remplacer', 'Replace') : tr('Téléverser', 'Upload')}</Button>
              {data.has_cv && <Button size="sm" variant="secondary" icon={Download} onClick={() => download('/me/cv', 'CV.pdf').catch((e) => toast.error(errorMessage(e)))}>{tr('Télécharger', 'Download')}</Button>}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
