import type {
  DeclarationRequest,
  PageResponse,
  SinistreDetail,
  SinistreResume,
  StatutSinistre,
  TypeSinistre,
} from '../types/api'
import { get, post } from './client'

/** Filtres de GET /api/sinistres. Un filtre absent n'est pas envoyé. */
export interface FiltresSinistres {
  titulaire?: string
  statut?: StatutSinistre
  type?: TypeSinistre
  tardive?: boolean
  page?: number
  size?: number
  sort?: string
}

export function rechercherSinistres(filtres: FiltresSinistres): Promise<PageResponse<SinistreResume>> {
  const parametres = new URLSearchParams()
  for (const [cle, valeur] of Object.entries(filtres)) {
    if (valeur !== undefined) {
      parametres.set(cle, String(valeur))
    }
  }
  return get<PageResponse<SinistreResume>>(`/api/sinistres?${parametres}`)
}

export function declarerSinistre(demande: DeclarationRequest): Promise<SinistreDetail> {
  return post<SinistreDetail>('/api/sinistres', demande)
}
