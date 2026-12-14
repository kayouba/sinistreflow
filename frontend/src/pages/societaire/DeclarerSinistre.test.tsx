import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/client'
import { listerContrats } from '../../api/contrats'
import { declarerSinistre } from '../../api/sinistres'
import { rendre } from '../../test/rendu'
import type { Contrat } from '../../types/api'
import { DeclarerSinistre } from './DeclarerSinistre'

// Les fonctions d'API sont remplacées par des fonctions simulées : aucun appel réseau pendant les tests
vi.mock('../../api/contrats', () => ({ listerContrats: vi.fn() }))
vi.mock('../../api/sinistres', () => ({ declarerSinistre: vi.fn() }))

const CONTRAT_AUTO: Contrat = {
  id: 1,
  numero: 'AUTO-2024-00125',
  type: 'AUTO',
  titulaire: 'Marie Durand',
  dateDebut: '2024-12-14',
  dateFin: '2027-12-14',
  statut: 'ACTIF',
  garanties: ['COLLISION', 'BRIS_DE_GLACE'],
  franchise: 300,
  plafond: 15000,
}

async function choisirLeContratAuto() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('radio', { name: /AUTO-2024-00125/ }))
  await user.click(screen.getByRole('button', { name: 'Suivant' }))
  return user
}

describe('Formulaire de déclaration', () => {
  beforeEach(() => {
    vi.mocked(listerContrats).mockResolvedValue([CONTRAT_AUTO])
    vi.mocked(declarerSinistre).mockReset()
  })

  it("demande de choisir un contrat avant d'avancer", async () => {
    const user = userEvent.setup()
    rendre(<DeclarerSinistre />)

    await screen.findByRole('radio', { name: /AUTO-2024-00125/ })
    await user.click(screen.getByRole('button', { name: 'Suivant' }))

    expect(await screen.findByText('Choisissez le contrat concerné.')).toBeInTheDocument()
  })

  it("signale chaque champ obligatoire manquant à l'étape 2", async () => {
    rendre(<DeclarerSinistre />)
    const user = await choisirLeContratAuto()

    await user.click(screen.getByRole('button', { name: 'Suivant' }))

    expect(await screen.findByText('Choisissez le type de sinistre.')).toBeInTheDocument()
    expect(screen.getByText('Indiquez la date de survenance.')).toBeInTheDocument()
    expect(screen.getByText('Indiquez le lieu du sinistre.')).toBeInTheDocument()
    expect(screen.getByText('Décrivez les circonstances du sinistre.')).toBeInTheDocument()
    expect(screen.getByText('Indiquez le montant estimé des dommages.')).toBeInTheDocument()
    expect(screen.getByLabelText('Lieu')).toHaveAttribute('aria-invalid', 'true')
  })

  it('ne propose que les garanties du contrat choisi', async () => {
    rendre(<DeclarerSinistre />)
    await choisirLeContratAuto()

    const options = screen.getAllByRole('option').map((option) => option.textContent)
    expect(options).toEqual(['Choisir…', 'Collision', 'Bris de glace'])
  })

  it("affiche le message d'une règle métier refusée par l'API (422)", async () => {
    vi.mocked(declarerSinistre).mockRejectedValue(
      new ApiError(422, 'HORS_PERIODE', 'La date de survenance est en dehors de la période de validité du contrat.'),
    )
    rendre(<DeclarerSinistre />)
    const user = await choisirLeContratAuto()

    await user.selectOptions(screen.getByLabelText('Type de sinistre'), 'COLLISION')
    // Un champ date se remplit par sa valeur ISO (la saisie au clavier dépend du navigateur)
    fireEvent.change(screen.getByLabelText('Date de survenance'), { target: { value: '2026-01-10' } })
    await user.type(screen.getByLabelText('Lieu'), 'Niort')
    await user.type(screen.getByLabelText('Circonstances'), 'Choc arrière')
    await user.type(screen.getByLabelText('Montant estimé des dommages'), '1250,50')
    await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await user.click(await screen.findByRole('button', { name: 'Confirmer la déclaration' }))

    expect(await screen.findByText('Déclaration refusée')).toBeInTheDocument()
    expect(screen.getByText(/en dehors de la période de validité/)).toBeInTheDocument()
    // Le montant saisi avec une virgule est envoyé en nombre
    expect(vi.mocked(declarerSinistre).mock.calls[0]?.[0]).toMatchObject({ contratId: 1, montantEstime: 1250.5 })
  })
})
