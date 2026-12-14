/**
 * Types alignés sur les DTO Java du backend (records du package dto).
 * Les énumérations Java deviennent des unions de chaînes ; les montants BigDecimal arrivent en number JSON ;
 * les dates LocalDate arrivent en chaînes ISO (« 2026-06-15 »).
 */

export const TYPES_SINISTRE = [
  'COLLISION',
  'BRIS_DE_GLACE',
  'VOL',
  'DEGAT_DES_EAUX',
  'INCENDIE',
  'CATASTROPHE_NATURELLE',
] as const
export type TypeSinistre = (typeof TYPES_SINISTRE)[number]

export const STATUTS_SINISTRE = [
  'DECLARE',
  'EN_INSTRUCTION',
  'EXPERTISE',
  'ACCEPTE',
  'REFUSE',
  'INDEMNISE',
  'CLOS',
] as const
export type StatutSinistre = (typeof STATUTS_SINISTRE)[number]

export type TypeContrat = 'AUTO' | 'HABITATION'
export type StatutContrat = 'ACTIF' | 'RESILIE'

export interface Contrat {
  id: number
  numero: string
  type: TypeContrat
  titulaire: string
  dateDebut: string
  dateFin: string
  statut: StatutContrat
  garanties: TypeSinistre[]
  franchise: number
  plafond: number
}

export interface Historique {
  ancienStatut: StatutSinistre | null
  nouveauStatut: StatutSinistre
  auteur: string
  commentaire: string | null
  date: string
}

export interface SinistreResume {
  id: number
  reference: string
  numeroContrat: string
  titulaire: string
  type: TypeSinistre
  dateSurvenance: string
  dateDeclaration: string
  montantEstime: number
  statut: StatutSinistre
  declarationTardive: boolean
}

export interface SinistreDetail {
  id: number
  reference: string
  type: TypeSinistre
  dateSurvenance: string
  dateDeclaration: string
  lieu: string
  description: string
  montantEstime: number
  montantIndemnise: number | null
  statut: StatutSinistre
  declarationTardive: boolean
  contrat: Contrat
  historique: Historique[]
}

export interface PageResponse<T> {
  elements: T[]
  page: number
  taille: number
  totalElements: number
  totalPages: number
}

export interface DeclarationRequest {
  contratId: number
  type: TypeSinistre
  dateSurvenance: string
  lieu: string
  description: string
  montantEstime: number
}

export interface TransitionRequest {
  statut: StatutSinistre
  commentaire?: string
}

/** Corps de toutes les réponses d'erreur du backend (ErreurResponse). */
export interface ErreurResponse {
  status: number
  code: string
  message: string
  timestamp: string
  path: string
}

export interface Dashboard {
  dossiersTotal: number
  dossiersEnCours: number
  declarationsTardivesEnCours: number
  /** null tant qu'aucun dossier n'a reçu de décision. */
  delaiMoyenTraitementJours: number | null
  tauxAcceptation: number | null
  nombreDecisions: number
  nombreAcceptations: number
  repartitionParType: { type: TypeSinistre; nombre: number }[]
}
