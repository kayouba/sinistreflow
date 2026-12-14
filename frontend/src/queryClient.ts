import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api/client'

/**
 * Cache des données serveur partagé par toute l'application.
 * Une erreur 4xx (dossier introuvable, règle métier) ne sert à rien de la retenter :
 * on ne retente qu'une fois, et seulement les erreurs réseau ou serveur.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (nombreEchecs, erreur) => {
        const erreurClient = erreur instanceof ApiError && erreur.status >= 400 && erreur.status < 500
        return !erreurClient && nombreEchecs < 1
      },
    },
  },
})

/**
 * Toutes nos fonctions d'API lèvent des ApiError : on l'indique une fois à TanStack Query,
 * ainsi `error` est typé ApiError (avec status et code) dans tous les hooks.
 */
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError
  }
}
