import { GraduationCap } from 'lucide-react'
import { useState } from 'react'
import InternshipList from '../../components/InternshipList'
import { Card, Empty, PageHeader, Pagination, Spinner, Tabs } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useFetch } from '../../lib/useFetch'

export default function CompanyInterns() {
  const { tr } = useI18n()
  const [statut, setStatut] = useState('en_cours')
  const [page, setPage] = useState(1)
  const { data, loading } = useFetch('/internships', { params: { statut: statut || undefined, page } })

  return (
    <>
      <PageHeader eyebrow={tr('Suivi', 'Follow-up')} title={tr('Mes stagiaires', 'My interns')}>
        {tr('Validez les rapports hebdomadaires, évaluez vos stagiaires et confirmez la fin des stages.', 'Review weekly reports, evaluate interns and confirm completions.')}
      </PageHeader>
      <div className="mb-5">
        <Tabs value={statut} onChange={(v) => { setStatut(v); setPage(1) }} tabs={[
          { value: 'en_cours', label: tr('En cours', 'Ongoing') },
          { value: 'termine', label: tr('Terminés', 'Completed') },
          { value: '', label: tr('Tous', 'All') },
        ]} />
      </div>
      {loading ? <Spinner /> : !data?.data.length ? (
        <Card><Empty icon={GraduationCap} title={tr('Aucun stagiaire', 'No interns')}>{tr('Un stage est créé quand vous acceptez une candidature.', 'An internship is created when you accept an application.')}</Empty></Card>
      ) : (
        <>
          <InternshipList items={data.data} base="/entreprise/stages" showStudent profileBase="/entreprise/candidatures" />
          <Pagination meta={data} onPage={setPage} />
        </>
      )}
    </>
  )
}
