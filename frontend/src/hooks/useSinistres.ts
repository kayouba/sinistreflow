import { keepPreviousData, queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  changerStatut,
  declarerSinistre,
  listerTransitionsPossibles,
  obtenirSinistre,
  rechercherSinistres,
  type FiltresSinistres,
} from '../api/sinistres'
import type { DeclarationRequest, TransitionRequest } from '../types/api'

/**
 * La clé de cache contient les filtres : changer un filtre déclenche un nouvel appel,
 * revenir à des filtres déjà vus réutilise le résultat en cache.
 */
export function useSinistres(filtres: FiltresSinistres) {
  return useQuery({
    queryKey: ['sinistres', 'liste', filtres],
    queryFn: () => rechercherSinistres(filtres),
    // Pendant le chargement d'une autre page ou d'un autre filtre, on garde l'ancien résultat affiché
    placeholderData: keepPreviousData,
  })
}

export function useDeclarerSinistre() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (demande: DeclarationRequest) => declarerSinistre(demande),
    // Les listes en cache ne contiennent pas le nouveau dossier : on les marque périmées pour les recharger
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sinistres'] }),
  })
}

/**
 * Un identifiant lu dans l'URL peut être invalide (/dossiers/abc) : la requête n'est alors pas lancée
 * (enabled: false) et l'écran affiche « introuvable » sans appeler l'API.
 */
export function estIdentifiantValide(id: number): boolean {
  return Number.isInteger(id) && id > 0
}

/**
 * Définition unique de la requête « détail d'un dossier » (clé + fonction), partagée par
 * useSinistre et par le préchargement : impossible qu'ils utilisent deux clés différentes.
 */
function optionsDetailSinistre(id: number) {
  return queryOptions({
    queryKey: ['sinistres', 'detail', id],
    queryFn: () => obtenirSinistre(id),
    enabled: estIdentifiantValide(id),
  })
}

export function useSinistre(id: number) {
  return useQuery(optionsDetailSinistre(id))
}

/**
 * Renvoie une fonction qui charge un dossier en cache avant qu'on l'ouvre (au survol ou au focus d'un lien).
 * Quand l'utilisateur clique, le détail s'affiche immédiatement. Sans effet si le cache est encore frais.
 */
export function usePrechargerSinistre() {
  const queryClient = useQueryClient()
  return (id: number) => queryClient.prefetchQuery(optionsDetailSinistre(id))
}

export function useTransitionsPossibles(id: number) {
  return useQuery({
    queryKey: ['sinistres', 'transitions', id],
    queryFn: () => listerTransitionsPossibles(id),
    enabled: estIdentifiantValide(id),
  })
}

export function useChangerStatut(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (demande: TransitionRequest) => changerStatut(id, demande),
    onSuccess: (sinistre) => {
      // La réponse contient déjà le dossier à jour : on l'écrit dans le cache pour un affichage immédiat,
      // puis on invalide le reste (listes, transitions possibles), qui sera rechargé.
      queryClient.setQueryData(['sinistres', 'detail', id], sinistre)
      return queryClient.invalidateQueries({ queryKey: ['sinistres'] })
    },
    onError: (erreur) => {
      // 409 : le dossier a changé de statut entre l'affichage et le clic (autre gestionnaire, autre onglet).
      // On recharge le dossier pour afficher son état réel et les actions réellement possibles.
      if (erreur.status === 409) {
        return queryClient.invalidateQueries({ queryKey: ['sinistres'] })
      }
    },
  })
}
