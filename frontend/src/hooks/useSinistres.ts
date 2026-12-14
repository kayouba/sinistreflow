import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { declarerSinistre, rechercherSinistres, type FiltresSinistres } from '../api/sinistres'
import type { DeclarationRequest } from '../types/api'

/**
 * La clé de cache contient les filtres : changer un filtre déclenche un nouvel appel,
 * revenir à des filtres déjà vus réutilise le résultat en cache.
 */
export function useSinistres(filtres: FiltresSinistres) {
  return useQuery({
    queryKey: ['sinistres', 'liste', filtres],
    queryFn: () => rechercherSinistres(filtres),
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
