import { LayoutDashboard, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { homeFor, useAuth } from '../../context/AuthContext'
import { useI18n } from '../../context/I18nContext'
import { Button } from '../ui'
import { Brand } from './Brand'
import { LangToggle } from './LangToggle'

export default function PublicLayout() {
  const { user } = useAuth()
  const { tr } = useI18n()
  const [open, setOpen] = useState(false)
  const link = ({ isActive }) => `text-sm font-medium transition ${isActive ? 'text-primary' : 'text-ink-soft hover:text-ink'}`

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-outline-soft/70 bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Brand />
          <nav className="hidden items-center gap-8 md:flex">
            <NavLink to="/offres" className={link}>{tr('Offres', 'Offers')}</NavLink>
            {!user && <NavLink to="/connexion" className={link}>{tr('Connexion', 'Sign in')}</NavLink>}
            {!user && <NavLink to="/inscription" className={link}>{tr('Inscription', 'Sign up')}</NavLink>}
          </nav>
          <div className="flex items-center gap-2">
            <LangToggle />
            {user
              ? <Button to={homeFor(user)} size="sm" icon={LayoutDashboard} className="hidden sm:inline-flex">{tr('Mon espace', 'My space')}</Button>
              : <Button to="/inscription" size="sm" className="hidden sm:inline-flex">{tr('Créer un compte', 'Create account')}</Button>}
            <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
          </div>
        </div>
        {open && (
          <nav className="flex flex-col gap-3 border-t border-outline-soft px-4 py-4 md:hidden" onClick={() => setOpen(false)}>
            <NavLink to="/offres" className={link}>{tr('Offres', 'Offers')}</NavLink>
            {user
              ? <NavLink to={homeFor(user)} className={link}>{tr('Mon espace', 'My space')}</NavLink>
              : <><NavLink to="/connexion" className={link}>{tr('Connexion', 'Sign in')}</NavLink><NavLink to="/inscription" className={link}>{tr('Inscription', 'Sign up')}</NavLink></>}
          </nav>
        )}
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="border-t border-outline-soft bg-surface-low">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div>
            <Brand />
            <p className="mt-3 text-sm text-ink-soft">{tr('Des offres de stage à l’attestation vérifiable, en un seul espace.', 'From internship offers to a verifiable certificate, in one place.')}</p>
          </div>
          <FooterCol title={tr('Navigation', 'Navigation')} links={[['/offres', tr('Trouver un stage', 'Find an internship')], ['/inscription', tr('Espace recruteur', 'For recruiters')], ['/inscription', tr('Créer un compte', 'Create an account')]]} />
          <FooterCol title={tr('Plateforme', 'Platform')} links={[['/connexion', tr('Connexion', 'Sign in')], ['/offres', tr('Catalogue des offres', 'Offer catalogue')]]} />
          <div>
            <p className="eyebrow mb-3 text-ink-soft">{tr('Projet', 'Project')}</p>
            <p className="text-sm text-ink-soft">{tr('Mini-projet web 3IL4 — 2026-2027', 'Web mini-project 3IL4 — 2026-2027')}</p>
          </div>
        </div>
        <p className="border-t border-outline-soft py-4 text-center text-xs text-outline">© 2026 StageTrack</p>
      </footer>
    </div>
  )
}

function FooterCol({ title, links }) {
  return (
    <div>
      <p className="eyebrow mb-3 text-ink-soft">{title}</p>
      <ul className="space-y-2 text-sm">{links.map(([to, text]) => <li key={text}><NavLink to={to} className="text-ink-soft hover:text-primary">{text}</NavLink></li>)}</ul>
    </div>
  )
}
