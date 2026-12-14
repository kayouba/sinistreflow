import type { ReactNode } from 'react'

/** Liste « libellé : valeur » (<dl> HTML), utilisée pour les récapitulatifs et les fiches de dossier. */
export function ListeInformations({ children }: { children: ReactNode }) {
  return <dl className="divide-y divide-slate-200">{children}</dl>
}

/** `large` donne plus de place au libellé ; sinon libellé et valeur s'empilent dans les colonnes étroites. */
export function Information({ terme, children, large = false }: { terme: string; children: ReactNode; large?: boolean }) {
  return (
    <div className={`grid gap-1 py-3 ${large ? 'sm:grid-cols-[12rem_1fr]' : ''}`}>
      <dt className="text-sm text-slate-500">{terme}</dt>
      <dd className="text-sm text-slate-900">{children}</dd>
    </div>
  )
}
