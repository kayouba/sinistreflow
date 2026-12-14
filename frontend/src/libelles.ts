import type { StatutSinistre, TypeContrat, TypeSinistre } from './types/api'

/** Textes affichés pour les valeurs techniques renvoyées par l'API. */

export const LIBELLES_STATUT: Record<StatutSinistre, string> = {
  DECLARE: 'Déclaré',
  EN_INSTRUCTION: 'En instruction',
  EXPERTISE: 'Expertise',
  ACCEPTE: 'Accepté',
  REFUSE: 'Refusé',
  INDEMNISE: 'Indemnisé',
  CLOS: 'Clos',
}

/** Libellé du bouton qui fait passer un dossier au statut indiqué (espace gestionnaire). */
export const LIBELLES_ACTION: Record<StatutSinistre, string> = {
  DECLARE: 'Déclarer',
  EN_INSTRUCTION: 'Prendre en charge',
  EXPERTISE: 'Missionner un expert',
  ACCEPTE: 'Accepter le sinistre',
  REFUSE: 'Refuser le sinistre',
  INDEMNISE: 'Indemniser',
  CLOS: 'Clore le dossier',
}

export const LIBELLES_TYPE_SINISTRE: Record<TypeSinistre, string> = {
  COLLISION: 'Collision',
  BRIS_DE_GLACE: 'Bris de glace',
  VOL: 'Vol',
  DEGAT_DES_EAUX: 'Dégât des eaux',
  INCENDIE: 'Incendie',
  CATASTROPHE_NATURELLE: 'Catastrophe naturelle',
}

export const LIBELLES_TYPE_CONTRAT: Record<TypeContrat, string> = {
  AUTO: 'Automobile',
  HABITATION: 'Habitation',
}

const formatMontant = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const formatDate = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const formatDateHeure = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' })

/** 1850.5 devient « 1 850,50 € ». */
export function formaterMontant(montant: number): string {
  return formatMontant.format(montant)
}

/** « 2026-06-15 » devient « 15/06/2026 ». */
export function formaterDate(dateIso: string): string {
  // Une date seule (sans heure) serait lue en UTC par new Date() et pourrait reculer d'un jour : on la découpe.
  const [annee, mois, jour] = dateIso.slice(0, 10).split('-').map(Number)
  return formatDate.format(new Date(annee ?? 0, (mois ?? 1) - 1, jour ?? 1))
}

/** « 2026-06-15T10:30:00 » (date et heure locales, sans fuseau) devient « 15/06/2026 10:30 ». */
export function formaterDateHeure(dateHeureIso: string): string {
  return formatDateHeure.format(new Date(dateHeureIso))
}

/** Date du jour au format ISO local (« 2026-06-15 »), comme l'attend un champ <input type="date">. */
export function aujourdhuiIso(): string {
  const maintenant = new Date()
  const mois = String(maintenant.getMonth() + 1).padStart(2, '0')
  const jour = String(maintenant.getDate()).padStart(2, '0')
  return `${maintenant.getFullYear()}-${mois}-${jour}`
}
