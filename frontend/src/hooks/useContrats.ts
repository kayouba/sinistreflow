import { useQuery } from '@tanstack/react-query'
import { listerContrats } from '../api/contrats'

export function useContrats(titulaire: string) {
  return useQuery({
    queryKey: ['contrats', titulaire],
    queryFn: () => listerContrats(titulaire),
  })
}
