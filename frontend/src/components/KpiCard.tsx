import type { ReactNode } from 'react'

interface KpiCardProps {
  libelle: string
  valeur: string
  /** Précision sous le chiffre (définition de l'indicateur, période...). */
  detail?: string
  /** Lien ou action facultatifs en bas de carte. */
  action?: ReactNode
}

/** Un indicateur clé : libellé, grand chiffre, précision. */
export function KpiCard({ libelle, valeur, detail, action }: KpiCardProps) {
  return (
    <div className="flex flex-col rounded-lg border border-slate-200 border-t-2 border-t-primaire bg-white p-5">
      <p className="text-sm font-medium text-slate-600">{libelle}</p>
      <p className="mt-3 font-mono text-4xl font-semibold tracking-tight tabular-nums text-slate-900">{valeur}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
      {action && <div className="mt-auto pt-3">{action}</div>}
    </div>
  )
}
