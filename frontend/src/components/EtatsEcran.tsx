import type { ReactNode } from 'react'

/**
 * Les trois états qu'un écran alimenté par l'API doit toujours gérer : chargement, erreur, vide.
 */

export function EtatChargement({ message = 'Chargement…' }: { message?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 py-10 text-sm text-slate-600">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-primaire"
      />
      {message}
    </div>
  )
}

interface MessageErreurProps {
  titre?: string
  message: string
  /** Affiche un bouton « Réessayer » si fourni. */
  onReessayer?: () => void
  children?: ReactNode
}

/** Encadré d'erreur. role="alert" le fait annoncer immédiatement par les lecteurs d'écran. */
export function MessageErreur({ titre = 'Une erreur est survenue', message, onReessayer, children }: MessageErreurProps) {
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm">
      <p className="font-semibold text-red-900">{titre}</p>
      <p className="mt-1 text-red-800">{message}</p>
      {(onReessayer || children) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {onReessayer && (
            <button
              type="button"
              onClick={onReessayer}
              className="rounded-md border border-red-300 bg-white px-3 py-1.5 font-medium text-red-900 hover:bg-red-100"
            >
              Réessayer
            </button>
          )}
          {children}
        </div>
      )}
    </div>
  )
}

export function EtatVide({ titre, message, action }: { titre: string; message?: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <p className="font-medium text-slate-900">{titre}</p>
      {message && <p className="mt-1 text-sm text-slate-600">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
