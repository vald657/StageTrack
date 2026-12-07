import {
  Award, BarChart3, Briefcase, Building2, CalendarClock, ClipboardCheck, FileText, Flag, GraduationCap, Heart,
  History, LayoutDashboard, LogOut, Menu, Settings, ShieldCheck, Users, X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { label, ROLES } from '../../lib/labels'
import { Avatar, Badge } from '../ui'
import { Brand } from './Brand'
import { LangToggle } from './LangToggle'
import { NotificationBell } from './NotificationBell'

function navFor(role, tr) {
  if (role === 'student') return [
    ['/etudiant', LayoutDashboard, tr('Tableau de bord', 'Dashboard'), true],
    ['/offres', Briefcase, tr('Offres', 'Offers')],
    ['/candidatures', FileText, tr('Candidatures', 'Applications')],
    ['/entretiens', CalendarClock, tr('Entretiens', 'Interviews')],
    ['/stages', ClipboardCheck, tr('Suivi hebdomadaire', 'Weekly reports')],
    ['/attestations', Award, tr('Attestations', 'Certificates')],
    ['/favoris', Heart, tr('Favoris & alertes', 'Saved & alerts')],
    ['/profil', GraduationCap, tr('Mon profil', 'My profile')],
  ]
  if (role === 'company') return [
    ['/entreprise', LayoutDashboard, tr('Tableau de bord', 'Dashboard'), true],
    ['/entreprise/offres', Briefcase, tr('Mes offres', 'My offers')],
    ['/entreprise/candidatures', FileText, tr('Candidatures', 'Applications')],
    ['/entreprise/entretiens', CalendarClock, tr('Entretiens', 'Interviews')],
    ['/entreprise/stages', Users, tr('Stagiaires', 'Interns')],
    ['/entreprise/profil', Building2, tr('Profil entreprise', 'Company profile')],
  ]
  return [
    ['/admin', BarChart3, tr('Vue d’ensemble', 'Overview'), true],
    ['/admin/comptes', Users, tr('Comptes', 'Accounts')],
    ['/admin/offres', ShieldCheck, tr('Offres à valider', 'Offers to review')],
    ['/admin/stages', ClipboardCheck, tr('Stages', 'Internships')],
    ['/admin/signalements', Flag, tr('Signalements', 'Reports')],
    ['/admin/audit', History, tr('Journal d’audit', 'Audit log')],
  ]
}

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const { tr, lang } = useI18n()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname])

  const items = navFor(user.role, tr)
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Brand to={items[0][0]} subtitle={label(ROLES, user.role, lang)} />
        <button className="rounded-lg p-1.5 lg:hidden" onClick={() => setOpen(false)} aria-label="Fermer le menu"><X className="size-5" /></button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map(([to, Icon, text, end]) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white shadow-sm' : 'text-ink-soft hover:bg-surface-mid hover:text-ink'}`}>
            <Icon className="size-[18px]" />{text}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-outline-soft px-3 py-3">
        <NavLink to="/parametres" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive ? 'bg-surface-mid text-ink' : 'text-ink-soft hover:bg-surface-mid'}`}>
          <Settings className="size-[18px]" />{tr('Paramètres', 'Settings')}
        </NavLink>
        <button onClick={async () => { await logout(); navigate('/') }} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-soft hover:bg-secondary-soft hover:text-secondary">
          <LogOut className="size-[18px]" />{tr('Déconnexion', 'Sign out')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-outline-soft bg-surface-low lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-surface-low shadow-xl">{sidebar}</aside>
        </div>
      )}

      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-outline-soft bg-surface/90 px-4 backdrop-blur sm:px-6">
        <button className="rounded-lg p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Menu"><Menu className="size-5" /></button>
        <div className="flex-1" />
        {user.role === 'company' && !user.company_validated && <Badge color="amber" className="hidden sm:inline-flex">{tr('Compte en attente de validation', 'Account awaiting approval')}</Badge>}
        <LangToggle />
        <NotificationBell />
        <NavLink to="/parametres" className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-surface-mid">
          <Avatar name={user.company?.raison_sociale ?? user.name} className="size-9 text-xs" />
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-sm font-medium">{user.company?.raison_sociale ?? user.name}</span>
            <span className="block text-xs text-ink-soft">{user.email}</span>
          </span>
        </NavLink>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8"><Outlet /></main>
    </div>
  )
}
