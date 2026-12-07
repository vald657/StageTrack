import { ClipboardCheck } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import InternshipList from '../../components/InternshipList'
import { Card, Empty, PageHeader, Spinner } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useFetch } from '../../lib/useFetch'

/** Stages de l'étudiant ; s'il n'y en a qu'un, on ouvre directement son suivi. */
export default function StudentInternships() {
  const { tr } = useI18n()
  const { data, loading } = useFetch('/internships')
  if (loading) return <Spinner />
  const list = data?.data ?? []
  if (list.length === 1) return <Navigate to={`/stages/${list[0].id}`} replace />

  return (
    <>
      <PageHeader eyebrow={tr('Suivi hebdomadaire', 'Weekly reports')} title={tr('Mes stages', 'My internships')} />
      {list.length === 0 ? (
        <Card><Empty icon={ClipboardCheck} title={tr('Aucun stage pour l’instant', 'No internship yet')}>{tr('Le suivi hebdomadaire s’ouvre dès qu’une entreprise accepte votre candidature.', 'Weekly follow-up opens once a company accepts your application.')}</Empty></Card>
      ) : <InternshipList items={list} base="/stages" />}
    </>
  )
}
