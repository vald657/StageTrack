import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout'
import PublicLayout from './components/layout/PublicLayout'
import { Spinner } from './components/ui'
import { homeFor, useAuth } from './context/AuthContext'

import AdminAudit from './pages/admin/Audit'
import AdminDashboard from './pages/admin/Dashboard'
import AdminFlags from './pages/admin/Flags'
import AdminInternships from './pages/admin/Internships'
import AdminModeration from './pages/admin/Moderation'
import AdminUsers from './pages/admin/Users'
import CompanyApplicationDetail from './pages/company/ApplicationDetail'
import CompanyDashboard from './pages/company/Dashboard'
import CompanyInterns from './pages/company/Interns'
import CompanyKanban from './pages/company/Kanban'
import CompanyOfferForm from './pages/company/OfferForm'
import CompanyOffers from './pages/company/Offers'
import CompanyProfile from './pages/company/Profile'
import Auth from './pages/public/Auth'
import CompanyPublic from './pages/public/CompanyPublic'
import Home from './pages/public/Home'
import NotFound from './pages/public/NotFound'
import OfferDetail from './pages/public/OfferDetail'
import { ForgotPassword, ResetPassword } from './pages/public/PasswordReset'
import Offers from './pages/public/Offers'
import Verify from './pages/public/Verify'
import InternshipDetail from './pages/shared/InternshipDetail'
import Interviews from './pages/shared/Interviews'
import Settings from './pages/shared/Settings'
import StudentApplications from './pages/student/Applications'
import StudentCertificates from './pages/student/Certificates'
import StudentDashboard from './pages/student/Dashboard'
import StudentFavorites from './pages/student/Favorites'
import StudentInternships from './pages/student/Internships'
import StudentProfile from './pages/student/Profile'

/** Protège un groupe de routes : connexion obligatoire et rôle autorisé. */
function RequireRole({ roles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner className="min-h-screen items-center" />
  if (!user) return <Navigate to="/connexion" replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />
  return children
}

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Pages publiques */}
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="connexion" element={user ? <Navigate to={homeFor(user)} replace /> : <Auth mode="login" />} />
        <Route path="inscription" element={user ? <Navigate to={homeFor(user)} replace /> : <Auth mode="register" />} />
        <Route path="mot-de-passe-oublie" element={<ForgotPassword />} />
        <Route path="reinitialiser" element={<ResetPassword />} />
        <Route path="verifier/:reference" element={<Verify />} />
        <Route path="entreprises/:id" element={<CompanyPublic />} />
        {/* Le catalogue reste public ; un étudiant connecté le voit dans son espace. */}
        {user?.role !== 'student' && <Route path="offres" element={<Offers />} />}
        {user?.role !== 'student' && <Route path="offres/:id" element={<OfferDetail />} />}
      </Route>

      {/* Espace connecté */}
      <Route element={<RequireRole><DashboardLayout /></RequireRole>}>
        <Route path="parametres" element={<Settings />} />

        <Route path="etudiant" element={<RequireRole roles={['student']}><StudentDashboard /></RequireRole>} />
        {user?.role === 'student' && <Route path="offres" element={<Offers />} />}
        {user?.role === 'student' && <Route path="offres/:id" element={<OfferDetail />} />}
        <Route path="candidatures" element={<RequireRole roles={['student']}><StudentApplications /></RequireRole>} />
        <Route path="entretiens" element={<RequireRole roles={['student']}><Interviews /></RequireRole>} />
        <Route path="stages" element={<RequireRole roles={['student']}><StudentInternships /></RequireRole>} />
        <Route path="stages/:id" element={<RequireRole roles={['student']}><InternshipDetail /></RequireRole>} />
        <Route path="attestations" element={<RequireRole roles={['student']}><StudentCertificates /></RequireRole>} />
        <Route path="favoris" element={<RequireRole roles={['student']}><StudentFavorites /></RequireRole>} />
        <Route path="profil" element={<RequireRole roles={['student']}><StudentProfile /></RequireRole>} />

        <Route path="entreprise" element={<RequireRole roles={['company']}><CompanyDashboard /></RequireRole>} />
        <Route path="entreprise/offres" element={<RequireRole roles={['company']}><CompanyOffers /></RequireRole>} />
        <Route path="entreprise/offres/nouvelle" element={<RequireRole roles={['company']}><CompanyOfferForm /></RequireRole>} />
        <Route path="entreprise/offres/:id" element={<RequireRole roles={['company']}><CompanyOfferForm /></RequireRole>} />
        <Route path="entreprise/candidatures" element={<RequireRole roles={['company']}><CompanyKanban /></RequireRole>} />
        <Route path="entreprise/candidatures/:id" element={<RequireRole roles={['company']}><CompanyApplicationDetail /></RequireRole>} />
        <Route path="entreprise/entretiens" element={<RequireRole roles={['company']}><Interviews /></RequireRole>} />
        <Route path="entreprise/stages" element={<RequireRole roles={['company']}><CompanyInterns /></RequireRole>} />
        <Route path="entreprise/stages/:id" element={<RequireRole roles={['company']}><InternshipDetail /></RequireRole>} />
        <Route path="entreprise/profil" element={<RequireRole roles={['company']}><CompanyProfile /></RequireRole>} />

        <Route path="admin" element={<RequireRole roles={['admin']}><AdminDashboard /></RequireRole>} />
        <Route path="admin/comptes" element={<RequireRole roles={['admin']}><AdminUsers /></RequireRole>} />
        <Route path="admin/offres" element={<RequireRole roles={['admin']}><AdminModeration /></RequireRole>} />
        <Route path="admin/stages" element={<RequireRole roles={['admin']}><AdminInternships /></RequireRole>} />
        <Route path="admin/stages/:id" element={<RequireRole roles={['admin']}><InternshipDetail /></RequireRole>} />
        <Route path="admin/signalements" element={<RequireRole roles={['admin']}><AdminFlags /></RequireRole>} />
        <Route path="admin/audit" element={<RequireRole roles={['admin']}><AdminAudit /></RequireRole>} />
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
