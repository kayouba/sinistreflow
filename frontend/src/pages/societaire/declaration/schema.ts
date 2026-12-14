import type { DefaultValues } from 'react-hook-form'
import { z } from 'zod'
import { aujourdhuiIso } from '../../../libelles'
import { TYPES_SINISTRE, type DeclarationRequest } from '../../../types/api'

/**
 * Validation côté client du formulaire de déclaration. Elle reprend les contraintes du DTO Java
 * (DeclarationRequest) pour prévenir l'utilisateur avant l'envoi. Le backend reste la référence :
 * les règles qui dépendent du contrat (période, garantie, statut) ne sont vérifiées que par lui.
 *
 * Les champs HTML produisent toujours des chaînes : contrat et montant restent des chaînes dans le formulaire
 * et sont convertis en nombres au moment de l'envoi (versDeclarationRequest).
 */

/** Jusqu'à 10 chiffres, puis éventuellement une virgule ou un point et 1 ou 2 décimales. */
const FORMAT_MONTANT = /^\d{1,10}([.,]\d{1,2})?$/

function montantEnNombre(montant: string): number {
  return Number(montant.replace(',', '.'))
}

export const schemaDeclaration = z.object({
  contratId: z.string().min(1, 'Choisissez le contrat concerné.'),
  type: z.enum(TYPES_SINISTRE, { error: 'Choisissez le type de sinistre.' }),
  dateSurvenance: z
    .string()
    .min(1, 'Indiquez la date de survenance.')
    // Comparaison de chaînes ISO (AAAA-MM-JJ) : l'ordre alphabétique est aussi l'ordre chronologique
    .refine((date) => date <= aujourdhuiIso(), 'La date de survenance ne peut pas être dans le futur.'),
  lieu: z.string().trim().min(1, 'Indiquez le lieu du sinistre.').max(255, 'Le lieu ne doit pas dépasser 255 caractères.'),
  description: z
    .string()
    .trim()
    .min(1, 'Décrivez les circonstances du sinistre.')
    .max(2000, 'La description ne doit pas dépasser 2000 caractères.'),
  montantEstime: z
    .string()
    .trim()
    .min(1, 'Indiquez le montant estimé des dommages.')
    .regex(FORMAT_MONTANT, 'Saisissez un montant en euros avec au plus 2 décimales, par exemple 1250,50.')
    .refine((montant) => montantEnNombre(montant) > 0, 'Le montant doit être supérieur à 0.'),
})

/** Valeurs pendant la saisie (avant validation). */
export type ValeursFormulaire = z.input<typeof schemaDeclaration>
/** Valeurs après validation par Zod (espaces retirés). */
export type ValeursValidees = z.output<typeof schemaDeclaration>

/** Le type de sinistre n'a pas de valeur initiale : la liste affiche « Choisir… » tant que rien n'est choisi. */
export const VALEURS_INITIALES: DefaultValues<ValeursFormulaire> = {
  contratId: '',
  dateSurvenance: '',
  lieu: '',
  description: '',
  montantEstime: '',
}

export const ETAPES = ['Contrat', 'Circonstances', 'Confirmation'] as const

/** Champs validés avant de passer à l'étape suivante. */
export const CHAMPS_PAR_ETAPE: (keyof ValeursFormulaire)[][] = [
  ['contratId'],
  ['type', 'dateSurvenance', 'lieu', 'description', 'montantEstime'],
  [],
]

export function versDeclarationRequest(valeurs: ValeursValidees): DeclarationRequest {
  return {
    contratId: Number(valeurs.contratId),
    type: valeurs.type,
    dateSurvenance: valeurs.dateSurvenance,
    lieu: valeurs.lieu,
    description: valeurs.description,
    montantEstime: montantEnNombre(valeurs.montantEstime),
  }
}
