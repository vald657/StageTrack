const loc = (lang) => (lang === 'en' ? 'en-GB' : 'fr-FR')

export const money = (n, lang) =>
  n == null ? null : `${new Intl.NumberFormat(loc(lang)).format(n)} FCFA`

/** « AAAA-MM-JJ » seul = date locale (sinon JavaScript la lit en UTC et peut afficher la veille). */
const parse = (d) => (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00`) : new Date(d))

export const date = (d, lang, opts = { day: '2-digit', month: 'short', year: 'numeric' }) =>
  d ? new Intl.DateTimeFormat(loc(lang), opts).format(parse(d)) : '—'

export const dateTime = (d, lang) =>
  date(d, lang, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export function timeAgo(d, lang) {
  if (!d) return ''
  const diff = (new Date(d).getTime() - Date.now()) / 1000
  const rtf = new Intl.RelativeTimeFormat(loc(lang), { numeric: 'auto' })
  const steps = [[60, 'second'], [3600, 'minute'], [86400, 'hour'], [604800, 'day'], [2629800, 'week'], [31557600, 'month'], [Infinity, 'year']]
  const divisors = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2629800, year: 31557600 }
  const [, unit] = steps.find(([limit]) => Math.abs(diff) < limit)
  return rtf.format(Math.round(diff / divisors[unit]), unit)
}

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()

/** Date du jour au format AAAA-MM-JJ (champs <input type="date">). */
export const today = () => new Date().toLocaleDateString('sv-SE')
