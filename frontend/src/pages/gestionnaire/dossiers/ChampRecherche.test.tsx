import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ChampRecherche } from './ChampRecherche'

describe('ChampRecherche (debounce)', () => {
  // Horloge simulée : on avance le temps à la main au lieu d'attendre vraiment 300 ms
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("n'envoie la recherche qu'une fois la frappe terminée", () => {
    const onRecherche = vi.fn()
    render(<ChampRecherche valeurAppliquee="" onRecherche={onRecherche} />)
    const champ = screen.getByLabelText('Rechercher')

    fireEvent.change(champ, { target: { value: 'd' } })
    act(() => vi.advanceTimersByTime(100))
    fireEvent.change(champ, { target: { value: 'du' } })
    act(() => vi.advanceTimersByTime(100))
    fireEvent.change(champ, { target: { value: 'dur' } })
    expect(onRecherche).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(300))
    expect(onRecherche).toHaveBeenCalledTimes(1)
    expect(onRecherche).toHaveBeenCalledWith('dur')
  })

  it('reprend la valeur appliquée quand elle change de l\'extérieur (réinitialisation)', () => {
    const onRecherche = vi.fn()
    const { rerender } = render(<ChampRecherche valeurAppliquee="durand" onRecherche={onRecherche} />)
    expect(screen.getByLabelText('Rechercher')).toHaveValue('durand')

    rerender(<ChampRecherche valeurAppliquee="" onRecherche={onRecherche} />)
    act(() => vi.advanceTimersByTime(500))

    expect(screen.getByLabelText('Rechercher')).toHaveValue('')
    expect(onRecherche).not.toHaveBeenCalled()
  })
})
