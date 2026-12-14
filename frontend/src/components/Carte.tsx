import type { ReactNode } from 'react'

/** Bloc blanc à bordure fine : la brique visuelle de base de l'interface. Le titre est facultatif. */
export function Carte({ titre, children }: { titre?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      {titre && <h2 className="mb-3 text-base font-semibold text-slate-900">{titre}</h2>}
      {children}
    </section>
  )
}
