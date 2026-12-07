import { Link } from 'react-router-dom'

export function Logo({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0b6b3a" />
      <path d="M9 21.5c1.6 1.2 3.6 1.8 5.6 1.8 3 0 5-1.4 5-3.6 0-4.6-9.8-2.8-9.8-7.6 0-2.1 2-3.6 4.8-3.6 1.8 0 3.4.5 4.6 1.3" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="23.5" cy="21" r="2.5" fill="#f2b705" />
    </svg>
  )
}

export function Brand({ to = '/', subtitle }) {
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <Logo />
      <span className="leading-tight">
        <span className="block font-semibold tracking-tight">StageTrack</span>
        {subtitle && <span className="block text-xs text-ink-soft">{subtitle}</span>}
      </span>
    </Link>
  )
}
