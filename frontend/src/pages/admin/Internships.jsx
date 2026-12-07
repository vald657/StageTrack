import { GraduationCap } from 'lucide-react'
import { useState } from 'react'
import InternshipList from '../../components/InternshipList'
import { Card, Empty, PageHeader, Pagination, Spinner, Tabs } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useFetch } from '../../lib/useFetch'

export default function AdminInternships() {
  const { tr } = useI18n()
  const [statut, setStatut] = useState('en_cours')
  const [page, setPage] = useState(1)
  const { data, loading } = useFetch('/internships', { params: { statut: statut || undefined, page } })

  return (
    <>
      <PageHeader eyebrow={tr('Administration', 'Administration')} title={tr('Stages', 'Internships')}>
        {tr('Consultez le suivi de tous les stages et révoquez une attestation si nécessaire.', 'View every internship and revoke a certificate if needed.')}
      </PageHeader>
      <div className="mb-5">
        <Tabs value={statut} onChange={(v) => { setStatut(v); setPage(1) }} tabs={[
          { value: 'en_cours', label: tr('En cours', 'Ongoing') },
          { value: 'termine', label: tr('Terminés', 'Completed') },
          { value: '', label: tr('Tous', 'All') },
        ]} />
      </div>
      {loading ? <Spinner /> : !data?.data.length ? (
        <Card><Empty icon={GraduationCap} title={tr('Aucun stage', 'No internships')} /></Card>
      ) : (
        <>
          <InternshipList items={data.data} base="/admin/stages" showStudent />
          <Pagination meta={data} onPage={setPage} />
        </>
      )}
    </>
  )
}
