import { describe, expect, it } from 'vitest'
import type { Historique, StatutSinistre } from '../../../types/api'
import { etapesProgression } from './progression'

/** Construit un historique qui suit les statuts donnés, dans l'ordre. */
function dossier(...statuts: StatutSinistre[]) {
  const historique: Historique[] = statuts.map((statut, index) => ({
    ancienStatut: index === 0 ? null : (statuts[index - 1] ?? null),
    nouveauStatut: statut,
    auteur: 'Test',
    commentaire: null,
    date: '2026-01-01T10:00:00',
  }))
  return { statut: statuts[statuts.length - 1] ?? 'DECLARE', historique }
}

describe('etapesProgression', () => {
  it("un dossier déclaré n'a franchi aucune étape", () => {
    const etapes = etapesProgression(dossier('DECLARE'))

    expect(etapes.map((e) => e.etat)).toEqual(['courante', 'a-venir', 'a-venir', 'a-venir', 'a-venir'])
  })

  it("l'expertise fait partie de l'étape d'instruction", () => {
    const etapes = etapesProgression(dossier('DECLARE', 'EN_INSTRUCTION', 'EXPERTISE'))

    expect(etapes[1]).toEqual({ libelle: 'Instruction', etat: 'courante', precision: 'Expertise en cours' })
  })

  it("un dossier refusé n'a pas d'étape d'indemnisation", () => {
    const etapes = etapesProgression(dossier('DECLARE', 'EN_INSTRUCTION', 'REFUSE'))

    expect(etapes[2]).toMatchObject({ libelle: 'Décision', etat: 'courante', precision: 'Refusé' })
    expect(etapes[3]).toMatchObject({ libelle: 'Indemnisation', etat: 'sans-objet' })
  })

  it('un dossier clos a toutes ses étapes terminées', () => {
    const etapes = etapesProgression(dossier('DECLARE', 'EN_INSTRUCTION', 'ACCEPTE', 'INDEMNISE', 'CLOS'))

    expect(etapes.every((e) => e.etat === 'terminee')).toBe(true)
    expect(etapes[2]?.precision).toBe('Accepté')
  })
})
