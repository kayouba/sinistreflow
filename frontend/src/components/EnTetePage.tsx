import type { ReactNode } from 'react'

interface EnTetePageProps {
  titre: string
  description?: string
  /** Zone à droite du titre, pour un bouton d'action par exemple. */
  actions?: ReactNode
}

/** Titre de page commun à tous les écrans. */
export function EnTetePage({ titre, description, actions }: EnTetePageProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{titre}</h1>
        {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
      </div>
      {actions}
    </div>
  )
}
