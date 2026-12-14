import { describe, expect, it } from 'vitest'
import { ecrireFiltres, lireFiltres, versFiltresApi } from './filtresUrl'

describe("filtres de la liste dans l'URL", () => {
  it('lit des filtres valides', () => {
    const filtres = lireFiltres(new URLSearchParams('statut=EXPERTISE&tardive=true&q=durand&page=2&tri=asc'))

    expect(filtres).toEqual({ statut: 'EXPERTISE', type: undefined, tardive: true, recherche: 'durand', page: 2, tri: 'asc' })
  })

  it("ignore les valeurs inconnues d'une URL modifiée à la main", () => {
    const filtres = lireFiltres(new URLSearchParams('statut=PAYE&type=TEMPETE&tardive=peut-etre&page=-3&tri=n-importe'))

    expect(filtres).toEqual({ statut: undefined, type: undefined, tardive: undefined, recherche: undefined, page: 1, tri: 'desc' })
  })

  it("n'écrit dans l'URL que ce qui diffère des valeurs par défaut", () => {
    expect(ecrireFiltres({ page: 1, tri: 'desc' }).toString()).toBe('')
    expect(ecrireFiltres({ tardive: false, page: 3, tri: 'asc' }).toString()).toBe('tardive=false&page=3&tri=asc')
  })

  it("convertit la page affichée (à partir de 1) en page de l'API (à partir de 0)", () => {
    expect(versFiltresApi({ page: 1, tri: 'desc' })).toMatchObject({ page: 0, size: 10, sort: 'dateDeclaration,desc' })
  })
})
