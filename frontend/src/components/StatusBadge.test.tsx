import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { STATUTS_SINISTRE } from '../types/api'
import { COULEURS_STATUT, StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it('affiche le libellé français du statut', () => {
    render(<StatusBadge statut="EN_INSTRUCTION" />)

    expect(screen.getByText('En instruction')).toBeInTheDocument()
  })

  it.each([
    ['DECLARE', 'bg-slate-100'],
    ['EN_INSTRUCTION', 'bg-blue-50'],
    ['EXPERTISE', 'bg-violet-50'],
    ['ACCEPTE', 'bg-green-50'],
    ['REFUSE', 'bg-red-50'],
    ['INDEMNISE', 'bg-emerald-700'],
    ['CLOS', 'bg-slate-700'],
  ] as const)('utilise la couleur prévue pour %s', (statut, classeAttendue) => {
    render(<StatusBadge statut={statut} />)

    expect(screen.getByText(/./)).toHaveClass(classeAttendue)
  })

  it('donne une couleur différente à chaque statut', () => {
    const couleurs = STATUTS_SINISTRE.map((statut) => COULEURS_STATUT[statut])

    expect(new Set(couleurs).size).toBe(STATUTS_SINISTRE.length)
  })
})
