import type { SinistreDetail } from '../../../types/api'

/**
 * Les grandes étapes d'un dossier telles que les voit le sociétaire.
 * Les 7 statuts techniques sont regroupés en 5 étapes lisibles (l'expertise fait partie de l'instruction).
 * Fonction pure : à partir d'un dossier, elle calcule l'état de chaque étape, sans rien afficher.
 */

export type EtatEtape = 'terminee' | 'courante' | 'a-venir' | 'sans-objet'

export interface EtapeProgression {
  libelle: string
  etat: EtatEtape
  /** Précision affichée sous l'étape (ex. « Expertise en cours », « Refusé »). */
  precision?: string
}

const LIBELLES = ['Déclaration', 'Instruction', 'Décision', 'Indemnisation', 'Clôture'] as const

/** Index de l'étape atteinte pour chaque statut. */
const ETAPE_ATTEINTE = {
  DECLARE: 0,
  EN_INSTRUCTION: 1,
  EXPERTISE: 1,
  ACCEPTE: 2,
  REFUSE: 2,
  INDEMNISE: 3,
  CLOS: 4,
} as const

export function etapesProgression(sinistre: Pick<SinistreDetail, 'statut' | 'historique'>): EtapeProgression[] {
  const atteinte = ETAPE_ATTEINTE[sinistre.statut]
  const refuse = sinistre.historique.some((ligne) => ligne.nouveauStatut === 'REFUSE')
  const clos = sinistre.statut === 'CLOS'

  return LIBELLES.map((libelle, index) => {
    // Un dossier refusé n'est jamais indemnisé
    if (index === 3 && refuse) {
      return { libelle, etat: 'sans-objet', precision: 'Sans objet' }
    }
    const etat: EtatEtape = index < atteinte || (clos && index === atteinte) ? 'terminee' : index === atteinte ? 'courante' : 'a-venir'

    let precision: string | undefined
    if (index === 1 && sinistre.statut === 'EXPERTISE') precision = 'Expertise en cours'
    if (index === 2 && atteinte >= 2) precision = refuse ? 'Refusé' : 'Accepté'
    return { libelle, etat, precision }
  })
}
