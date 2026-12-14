import type { FiltresSinistres } from '../../../api/sinistres'
import { STATUTS_SINISTRE, TYPES_SINISTRE, type StatutSinistre, type TypeSinistre } from '../../../types/api'

/**
 * Les filtres de la liste vivent dans l'URL (?statut=EXPERTISE&tardive=true&page=2&tri=asc) :
 * une recherche se partage par un lien, et le bouton « Précédent » du navigateur la retrouve.
 * L'URL peut être modifiée à la main : chaque valeur est vérifiée, une valeur inconnue est ignorée.
 */

export const TAILLE_PAGE = 10

export type Tri = 'desc' | 'asc'

export interface FiltresListe {
  statut?: StatutSinistre
  type?: TypeSinistre
  tardive?: boolean
  /** Texte libre (référence ou sociétaire). */
  recherche?: string
  /** Numéro de page affiché, à partir de 1 (l'API compte à partir de 0). */
  page: number
  tri: Tri
}

function estStatut(valeur: string | null): valeur is StatutSinistre {
  return STATUTS_SINISTRE.some((statut) => statut === valeur)
}

function estType(valeur: string | null): valeur is TypeSinistre {
  return TYPES_SINISTRE.some((type) => type === valeur)
}

export function lireFiltres(parametres: URLSearchParams): FiltresListe {
  const statut = parametres.get('statut')
  const type = parametres.get('type')
  const tardive = parametres.get('tardive')
  const page = Number(parametres.get('page'))
  const recherche = parametres.get('q')?.trim()
  return {
    statut: estStatut(statut) ? statut : undefined,
    type: estType(type) ? type : undefined,
    tardive: tardive === 'true' ? true : tardive === 'false' ? false : undefined,
    recherche: recherche ? recherche : undefined,
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    tri: parametres.get('tri') === 'asc' ? 'asc' : 'desc',
  }
}

/** Seules les valeurs différentes des valeurs par défaut sont écrites dans l'URL, pour qu'elle reste courte. */
export function ecrireFiltres(filtres: FiltresListe): URLSearchParams {
  const parametres = new URLSearchParams()
  if (filtres.statut) parametres.set('statut', filtres.statut)
  if (filtres.type) parametres.set('type', filtres.type)
  if (filtres.tardive !== undefined) parametres.set('tardive', String(filtres.tardive))
  if (filtres.recherche) parametres.set('q', filtres.recherche)
  if (filtres.page > 1) parametres.set('page', String(filtres.page))
  if (filtres.tri === 'asc') parametres.set('tri', 'asc')
  return parametres
}

export function versFiltresApi(filtres: FiltresListe): FiltresSinistres {
  return {
    statut: filtres.statut,
    type: filtres.type,
    tardive: filtres.tardive,
    recherche: filtres.recherche,
    page: filtres.page - 1,
    size: TAILLE_PAGE,
    sort: `dateDeclaration,${filtres.tri}`,
  }
}
