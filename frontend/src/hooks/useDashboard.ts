import { useQuery } from '@tanstack/react-query'
import { obtenirDashboard } from '../api/dashboard'

/**
 * La clé commence par 'sinistres' : un changement de statut ou une déclaration, qui invalident
 * ['sinistres'], rafraîchissent aussi les indicateurs.
 */
export function useDashboard() {
  return useQuery({
    queryKey: ['sinistres', 'dashboard'],
    queryFn: obtenirDashboard,
  })
}
