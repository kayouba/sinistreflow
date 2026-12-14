import { LIBELLES_STATUT } from '../libelles'
import type { StatutSinistre } from '../types/api'

/**
 * Couleur de chaque statut, la même partout dans l'application.
 * Les classes sont écrites en entier (pas de `bg-${couleur}`) : Tailwind ne génère que les classes
 * qu'il trouve telles quelles dans le code source.
 */
export const COULEURS_STATUT: Record<StatutSinistre, string> = {
  DECLARE: 'bg-slate-100 text-slate-700 ring-slate-300',
  EN_INSTRUCTION: 'bg-blue-50 text-blue-800 ring-blue-200',
  EXPERTISE: 'bg-violet-50 text-violet-800 ring-violet-200',
  ACCEPTE: 'bg-green-50 text-green-800 ring-green-200',
  REFUSE: 'bg-red-50 text-red-800 ring-red-200',
  INDEMNISE: 'bg-emerald-700 text-white ring-emerald-800',
  CLOS: 'bg-slate-700 text-white ring-slate-800',
}

export function StatusBadge({ statut }: { statut: StatutSinistre }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${COULEURS_STATUT[statut]}`}
    >
      {LIBELLES_STATUT[statut]}
    </span>
  )
}
