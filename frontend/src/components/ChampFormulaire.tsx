import type { ReactNode } from 'react'

/** Classes communes des champs de saisie ; la bordure passe au rouge quand aria-invalid vaut true. */
export const CLASSES_CHAMP =
  'block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-primaire focus:outline-none focus:ring-2 focus:ring-primaire/30 aria-invalid:border-red-500 aria-invalid:ring-red-500/20'

interface ChampFormulaireProps {
  /** Identifiant du champ : relie le <label> au champ, et le champ à son message d'erreur. */
  id: string
  libelle: string
  aide?: string
  erreur?: string
  children: ReactNode
}

/**
 * Libellé + champ + aide + message d'erreur. Le champ (children) doit porter l'id
 * et aria-describedby={idDescription(id)} pour que le message soit lu avec lui.
 */
export function ChampFormulaire({ id, libelle, aide, erreur, children }: ChampFormulaireProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-800">
        {libelle}
      </label>
      {children}
      <div id={idDescription(id)}>
        {aide && !erreur && <p className="mt-1 text-xs text-slate-500">{aide}</p>}
        {erreur && <p className="mt-1 text-sm text-red-700">{erreur}</p>}
      </div>
    </div>
  )
}

export function idDescription(id: string): string {
  return `${id}-description`
}
