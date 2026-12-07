import { api } from './api'

/** Bascule un favori et renvoie la nouvelle valeur. */
export async function toggleFavorite(offer) {
  const { data } = offer.favori
    ? await api.delete(`/offers/${offer.id}/favorite`)
    : await api.post(`/offers/${offer.id}/favorite`)
  return data.favori
}
