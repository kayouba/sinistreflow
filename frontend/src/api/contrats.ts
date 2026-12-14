import type { Contrat } from '../types/api'
import { get } from './client'

export function listerContrats(titulaire: string): Promise<Contrat[]> {
  return get<Contrat[]>(`/api/contrats?${new URLSearchParams({ titulaire })}`)
}
