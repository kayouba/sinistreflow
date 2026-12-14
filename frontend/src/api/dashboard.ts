import type { Dashboard } from '../types/api'
import { get } from './client'

export function obtenirDashboard(): Promise<Dashboard> {
  return get<Dashboard>('/api/dashboard')
}
