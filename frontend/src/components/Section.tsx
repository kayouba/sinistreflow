import type { ReactNode } from 'react'

interface SectionProps {
  titre?: string
  /**
   * Encadrée : réservé aux zones d'action (panneau d'instruction, formulaire).
   * Par défaut, une section est un titre posé sur un filet : la hiérarchie vient de la typographie,
   * pas d'une accumulation de boîtes.
   */
  encadree?: boolean
  children: ReactNode
}

export function Section({ titre, encadree = false, children }: SectionProps) {
  const titreSection = titre && (
    <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-900">{titre}</h2>
  )

  if (encadree) {
    return (
      <section className="rounded-md border border-slate-300 bg-white p-5">
        {titreSection}
        {children}
      </section>
    )
  }
  return (
    <section className="border-t border-slate-900 pt-3">
      {titreSection}
      {children}
    </section>
  )
}
