import type { ErreurResponse } from '../types/api'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

/**
 * Erreur renvoyée par toutes les fonctions de l'API. Elle porte le statut HTTP,
 * le code métier (ex. CONTRAT_INACTIF) et le message lisible fournis par le backend.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function estErreurResponse(valeur: unknown): valeur is ErreurResponse {
  return typeof valeur === 'object' && valeur !== null && 'code' in valeur && 'message' in valeur
}

/** Point unique par lequel passent tous les appels HTTP de l'application. */
async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  let reponse: Response
  try {
    reponse = await fetch(`${API_URL}${chemin}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...options.headers },
    })
  } catch {
    // fetch n'échoue que si le serveur est injoignable (une réponse 4xx ou 5xx n'est pas une exception)
    throw new ApiError(0, 'SERVEUR_INJOIGNABLE', 'Le serveur ne répond pas. Vérifiez que l’API est démarrée.')
  }

  if (!reponse.ok) {
    const corps: unknown = await reponse.json().catch(() => null)
    if (estErreurResponse(corps)) {
      throw new ApiError(reponse.status, corps.code, corps.message)
    }
    throw new ApiError(reponse.status, 'ERREUR_INCONNUE', `Erreur inattendue (HTTP ${reponse.status}).`)
  }

  return (await reponse.json()) as T
}

export function get<T>(chemin: string): Promise<T> {
  return requete<T>(chemin)
}

export function post<T>(chemin: string, corps: unknown): Promise<T> {
  return requete<T>(chemin, { method: 'POST', body: JSON.stringify(corps) })
}
