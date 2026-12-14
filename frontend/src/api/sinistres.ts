import type {
  DeclarationRequest,
  PageResponse,
  SinistreDetail,
  SinistreResume,
  StatutSinistre,
  TransitionRequest,
  TypeSinistre,
} from '../types/api'
import { get, post } from './client'

/** Filtres de GET /api/sinistres. Un filtre absent n'est pas envoyé. */
export interface FiltresSinistres {
  titulaire?: string
  statut?: StatutSinistre
  type?: TypeSinistre
  tardive?: boolean
  /** Texte cherché dans la référence et le nom du titulaire. */
  recherche?: string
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

export function obtenirSinistre(id: number): Promise<SinistreDetail> {
  return get<SinistreDetail>(`/api/sinistres/${id}`)
}

export function listerTransitionsPossibles(id: number): Promise<StatutSinistre[]> {
  return get<StatutSinistre[]>(`/api/sinistres/${id}/transitions-possibles`)
}

export function changerStatut(id: number, demande: TransitionRequest): Promise<SinistreDetail> {
  return post<SinistreDetail>(`/api/sinistres/${id}/transitions`, demande)
}
