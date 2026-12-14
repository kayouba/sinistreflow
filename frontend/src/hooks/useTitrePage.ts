import { useEffect } from 'react'

/**
 * Titre de l'onglet du navigateur. Utile pour s'y retrouver entre plusieurs onglets,
 * et c'est la première chose qu'annonce un lecteur d'écran à l'arrivée sur une page.
 * useEffect : modifier document.title est un effet de bord, hors du rendu.
 */
export function useTitrePage(titre: string) {
  useEffect(() => {
    document.title = `${titre} · SinistreFlow`
  }, [titre])
}
