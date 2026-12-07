import { ChevronLeft, ChevronRight, Inbox, Loader2, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../context/I18nContext'
import { initials } from '../lib/format'
import { label, STATUS } from '../lib/labels'

const cx = (...c) => c.filter(Boolean).join(' ')
export { cx }

const BUTTON = {
  primary: 'bg-primary text-white hover:bg-primary-dark shadow-sm',
  secondary: 'bg-white text-ink border border-outline-soft hover:bg-surface-low',
  ghost: 'text-primary hover:bg-primary-soft',
  danger: 'bg-secondary text-white hover:bg-[#a30d25]',
  'danger-ghost': 'text-secondary hover:bg-secondary-soft',
  accent: 'bg-accent text-accent-ink hover:brightness-95',
}

export function Button({ variant = 'primary', size = 'md', loading, icon: Icon, to, href, className, children, ...props }) {
  const classes = cx(
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap',
    size === 'sm' ? 'px-3 py-1.5 text-sm' : size === 'lg' ? 'px-5 py-3 text-base' : 'px-4 py-2.5 text-sm',
    BUTTON[variant], className,
  )
  const content = <>{loading ? <Loader2 className="size-4 animate-spin" /> : Icon && <Icon className="size-4" />}{children}</>
  if (to) return <Link to={to} className={classes} {...props}>{content}</Link>
  if (href) return <a href={href} className={classes} {...props}>{content}</a>
  return <button className={classes} disabled={loading || props.disabled} {...props}>{content}</button>
}

const BADGE = {
  green: 'bg-primary-soft text-primary-dark',
  red: 'bg-secondary-soft text-[#92001c]',
  amber: 'bg-accent-soft text-accent-ink',
  blue: 'bg-sky-100 text-sky-800',
  violet: 'bg-violet-100 text-violet-800',
  gray: 'bg-surface-high text-ink-soft',
}

export function Badge({ color = 'gray', className, children }) {
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', BADGE[color], className)}>{children}</span>
}

export function StatusBadge({ status }) {
  const { lang } = useI18n()
  return <Badge color={STATUS[status]?.[2] ?? 'gray'}>{label(STATUS, status, lang)}</Badge>
}

/** Pastille du score de correspondance (fonctionnalité 1). */
export function MatchBadge({ score, className }) {
  const { tr } = useI18n()
  if (score == null) return null
  const color = score >= 75 ? 'green' : score >= 50 ? 'amber' : 'gray'
  return <Badge color={color} className={className}>{score}% {tr('compatible', 'match')}</Badge>
}

export function Card({ className, children, ...props }) {
  return <div className={cx('card', className)} {...props}>{children}</div>
}

export function Field({ label: text, error, hint, children, className }) {
  return (
    <label className={cx('block', className)}>
      {text && <span className="label">{text}</span>}
      {children}
      {error ? <span className="mt-1 block text-xs text-secondary">{error}</span>
        : hint && <span className="mt-1 block text-xs text-outline">{hint}</span>}
    </label>
  )
}

export function Spinner({ className }) {
  return <div className={cx('flex justify-center py-16', className)}><Loader2 className="size-7 animate-spin text-primary" /></div>
}

export function Empty({ icon: Icon = Inbox, title, children, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-3 grid size-12 place-items-center rounded-full bg-surface-mid"><Icon className="size-6 text-outline" /></div>
      <p className="font-medium">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-ink-soft">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorBox({ children }) {
  return children ? <div role="alert" className="rounded-lg border border-secondary/30 bg-secondary-soft/60 px-4 py-3 text-sm text-[#92001c]">{children}</div> : null
}

export function Avatar({ name, className }) {
  return <span className={cx('grid shrink-0 place-items-center rounded-full bg-primary-soft font-semibold text-primary-dark', className ?? 'size-10 text-sm')}>{initials(name)}</span>
}

/** Logo de substitution : initiales de l'entreprise sur fond doux. */
export function CompanyLogo({ name, className }) {
  return <span className={cx('grid shrink-0 place-items-center rounded-xl bg-surface-mid font-bold text-primary-dark', className ?? 'size-12 text-sm')}>{initials(name)}</span>
}

export function Pagination({ meta, onPage }) {
  const { tr } = useI18n()
  if (!meta || meta.last_page <= 1) return null
  return (
    <nav className="flex items-center justify-center gap-2 pt-6" aria-label="Pagination">
      <Button variant="secondary" size="sm" icon={ChevronLeft} disabled={meta.current_page <= 1} onClick={() => onPage(meta.current_page - 1)}>{tr('Précédent', 'Previous')}</Button>
      <span className="px-2 text-sm text-ink-soft">{meta.current_page} / {meta.last_page}</span>
      <Button variant="secondary" size="sm" disabled={meta.current_page >= meta.last_page} onClick={() => onPage(meta.current_page + 1)}>{tr('Suivant', 'Next')}<ChevronRight className="size-4" /></Button>
    </nav>
  )
}

export function Modal({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title}
        className={cx('flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <div className="flex items-center justify-between border-b border-outline-soft px-5 py-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-outline hover:bg-surface-low hover:text-ink" aria-label="Fermer"><X className="size-5" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-outline-soft px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

export function PageHeader({ eyebrow, title, children, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {children && <p className="mt-1.5 max-w-2xl text-ink-soft">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({ icon: Icon, label: text, value, hint, tone = 'green', to }) {
  const tones = { green: 'bg-primary-soft text-primary', amber: 'bg-accent-soft text-accent-ink', red: 'bg-secondary-soft text-secondary', blue: 'bg-sky-100 text-sky-700' }
  const body = (
    <Card className="h-full p-5 transition hover:border-primary/40">
      <div className="flex items-center gap-3">
        <span className={cx('grid size-10 place-items-center rounded-xl', tones[tone])}><Icon className="size-5" /></span>
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{text}</span>
      </div>
      <p className="mt-4 text-3xl font-semibold tabular-nums">{value ?? '—'}</p>
      {hint && <p className="mt-1 text-sm text-ink-soft">{hint}</p>}
    </Card>
  )
  return to ? <Link to={to} className="block">{body}</Link> : body
}

/** Anneau de progression (suivi de stage). */
export function ProgressRing({ value, size = 72 }) {
  const r = 30
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, value))
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" role="img" aria-label={`${pct}%`}>
      <circle cx="36" cy="36" r={r} fill="none" stroke="var(--color-surface-high)" strokeWidth="7" />
      <circle cx="36" cy="36" r={r} fill="none" stroke="var(--color-primary)" strokeWidth="7" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} transform="rotate(-90 36 36)" />
      <text x="36" y="41" textAnchor="middle" className="fill-ink text-[15px] font-semibold">{pct}%</text>
    </svg>
  )
}

/** Barres horizontales simples (statistiques). */
export function BarList({ items, total }) {
  const max = total ?? Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate">{i.label}</span><span className="tabular-nums text-ink-soft">{i.display ?? i.value}</span></div>
          <div className="h-2 rounded-full bg-surface-high"><div className="h-2 rounded-full bg-primary" style={{ width: `${(i.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  )
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl bg-surface-mid p-1" role="tablist">
      {tabs.map((t) => (
        <button key={t.value} role="tab" aria-selected={value === t.value} onClick={() => onChange(t.value)}
          className={cx('whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition', value === t.value ? 'bg-white text-primary shadow-sm' : 'text-ink-soft hover:text-ink')}>
          {t.label}{t.count != null && <span className="ml-1.5 text-xs text-outline">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

/** Saisie de liste (compétences, filières) : Entrée ou virgule pour ajouter. */
export function TagInput({ value = [], onChange, placeholder }) {
  const add = (raw) => {
    const v = raw.trim()
    if (v && !value.some((x) => x.toLowerCase() === v.toLowerCase())) onChange([...value, v])
  }
  return (
    <div className="input flex min-h-11 flex-wrap items-center gap-1.5 py-1.5">
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary-dark">
          {tag}
          <button type="button" onClick={() => onChange(value.filter((t) => t !== tag))} aria-label={`Retirer ${tag}`}><X className="size-3" /></button>
        </span>
      ))}
      <input className="min-w-28 flex-1 bg-transparent py-1 text-sm outline-none" placeholder={placeholder}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(e.currentTarget.value); e.currentTarget.value = '' }
          if (e.key === 'Backspace' && !e.currentTarget.value && value.length) onChange(value.slice(0, -1))
        }}
        onBlur={(e) => { add(e.currentTarget.value); e.currentTarget.value = '' }} />
    </div>
  )
}
