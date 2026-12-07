import { Bell, BellOff, Heart, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OfferCard from '../../components/OfferCard'
import { Button, Card, Empty, Field, Modal, PageHeader, Spinner } from '../../components/ui'
import { useI18n } from '../../context/I18nContext'
import { useToast } from '../../context/ToastContext'
import { api, errorMessage } from '../../lib/api'
import { toggleFavorite } from '../../lib/favorites'
import { date } from '../../lib/format'
import { label, MODES } from '../../lib/labels'
import { useFetch } from '../../lib/useFetch'

const EMPTY = { nom: '', q: '', ville: '', domaine: '', mode: '' }

/** Fonctionnalité 2 : favoris et recherches enregistrées avec alerte e-mail. */
export default function StudentFavorites() {
  const { tr, lang } = useI18n()
  const toast = useToast()
  const navigate = useNavigate()
  const favs = useFetch('/me/favorites')
  const searches = useFetch('/saved-searches')
  const { data: filters } = useFetch('/offers/filters')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const unfav = async (offer) => {
    try {
      await toggleFavorite({ ...offer, favori: true })
      favs.setData((l) => l.filter((o) => o.id !== offer.id))
    } catch (e) { toast.error(errorMessage(e)) }
  }

  const create = async () => {
    setBusy(true)
    try {
      const { nom, ...rest } = form
      const criteres = Object.fromEntries(Object.entries(rest).filter(([, v]) => v))
      await api.post('/saved-searches', { nom, criteres })
      toast.success(tr('Alerte enregistrée : vous serez prévenu des nouvelles offres.', 'Alert saved: you’ll hear about new offers.'))
      setOpen(false); setForm(EMPTY); searches.reload()
    } catch (e) { toast.error(errorMessage(e)) } finally { setBusy(false) }
  }

  const toggleAlert = async (s) => {
    try {
      await api.put(`/saved-searches/${s.id}`, { alerte_active: !s.alerte_active })
      searches.setData((l) => l.map((x) => (x.id === s.id ? { ...x, alerte_active: !s.alerte_active } : x)))
    } catch (e) { toast.error(errorMessage(e)) }
  }
  const remove = async (s) => {
    try {
      await api.delete(`/saved-searches/${s.id}`)
      searches.setData((l) => l.filter((x) => x.id !== s.id))
    } catch (e) { toast.error(errorMessage(e)) }
  }
  const describe = (c = {}) => [c.q && `« ${c.q} »`, c.domaine, c.ville, c.mode && label(MODES, c.mode, lang)].filter(Boolean).join(' · ') || tr('Toutes les offres', 'All offers')

  return (
    <>
      <PageHeader eyebrow={tr('Veille', 'Watchlist')} title={tr('Favoris & alertes', 'Saved offers & alerts')}
        actions={<Button icon={Plus} onClick={() => setOpen(true)}>{tr('Nouvelle alerte', 'New alert')}</Button>}>
        {tr('Enregistrez une recherche : chaque nouvelle offre publiée qui y correspond vous est envoyée par e-mail.', 'Save a search: every new matching offer is emailed to you.')}
      </PageHeader>

      <h2 className="mb-3 font-semibold">{tr('Recherches enregistrées', 'Saved searches')}</h2>
      {searches.loading ? <Spinner /> : !searches.data?.length ? (
        <Card className="mb-8"><Empty icon={Bell} title={tr('Aucune alerte', 'No alerts')}>{tr('Créez une alerte pour être prévenu des nouvelles offres.', 'Create an alert to hear about new offers.')}</Empty></Card>
      ) : (
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          {searches.data.map((s) => (
            <Card key={s.id} className="flex items-start gap-4 p-5">
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${s.alerte_active ? 'bg-primary-soft text-primary' : 'bg-surface-mid text-outline'}`}>
                {s.alerte_active ? <Bell className="size-5" /> : <BellOff className="size-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{s.nom}</p>
                <p className="text-sm text-ink-soft">{describe(s.criteres)}</p>
                <p className="mt-1 text-xs text-outline">
                  {s.resultats} {tr('offre(s) actuellement', 'offer(s) currently')}
                  {s.last_notified_at && ` · ${tr('dernière alerte', 'last alert')} ${date(s.last_notified_at, lang)}`}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" icon={Search} onClick={() => navigate(`/offres?${new URLSearchParams(s.criteres)}`)}>{tr('Voir', 'View')}</Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleAlert(s)}>{s.alerte_active ? tr('Couper l’alerte', 'Mute alert') : tr('Réactiver', 'Re-enable')}</Button>
                  <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => remove(s)} aria-label={tr('Supprimer', 'Delete')} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <h2 className="mb-3 font-semibold">{tr('Offres favorites', 'Saved offers')}</h2>
      {favs.loading ? <Spinner /> : !favs.data?.length ? (
        <Card><Empty icon={Heart} title={tr('Aucun favori', 'Nothing saved yet')}>{tr('Cliquez sur le cœur d’une offre pour la garder ici.', 'Tap the heart on an offer to keep it here.')}</Empty></Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{favs.data.map((o) => <OfferCard key={o.id} offer={{ ...o, favori: true }} onToggleFavorite={unfav} />)}</div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={tr('Nouvelle alerte', 'New alert')}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>{tr('Annuler', 'Cancel')}</Button><Button loading={busy} disabled={!form.nom} onClick={create}>{tr('Enregistrer', 'Save')}</Button></>}>
        <div className="space-y-4">
          <Field label={tr('Nom de l’alerte', 'Alert name')}><input className="input" value={form.nom} onChange={set('nom')} placeholder={tr('Ex. Stages React à Douala', 'e.g. React internships in Douala')} /></Field>
          <Field label={tr('Mot-clé', 'Keyword')}><input className="input" value={form.q} onChange={set('q')} /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={tr('Domaine', 'Field')}>
              <select className="input" value={form.domaine} onChange={set('domaine')}><option value="">—</option>{filters?.domaines.map((d) => <option key={d}>{d}</option>)}</select>
            </Field>
            <Field label={tr('Ville', 'City')}>
              <select className="input" value={form.ville} onChange={set('ville')}><option value="">—</option>{filters?.villes.map((v) => <option key={v}>{v}</option>)}</select>
            </Field>
            <Field label="Mode">
              <select className="input" value={form.mode} onChange={set('mode')}><option value="">—</option>{filters?.modes.map((m) => <option key={m} value={m}>{label(MODES, m, lang)}</option>)}</select>
            </Field>
          </div>
        </div>
      </Modal>
    </>
  )
}
