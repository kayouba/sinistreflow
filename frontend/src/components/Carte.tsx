import type { ReactNode } from 'react'

/** Bloc blanc à bordure fine : la brique visuelle de base de l'interface. */
export function Carte({ children }: { children: ReactNode }) {
  return <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">{children}</section>
}
