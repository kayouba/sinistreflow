import type { ReactNode } from 'react'

export interface Indicateur {
  libelle: string
  valeur: string
  /** Unité affichée plus petite, en gris, à côté du chiffre (« jours », « % »). */
  unite?: string
  /** Une information réelle qui complète le chiffre, ou un lien. */
  detail?: ReactNode
}

/**
 * Indicateurs clés sur une seule bande, séparés par des filets : pas de cartes.
 * Les filets sont l'espace de 1 px entre les cases (gap-px) qui laisse voir le fond gris de la grille :
 * ils restent justes en 4 colonnes comme en 2, sans bordure à calculer case par case.
 * Chiffres en Inter à chasse fixe (tabular-nums) pour qu'ils s'alignent, unité en retrait.
 * <dl> : chaque libellé est associé à sa valeur pour les lecteurs d'écran.
 */
export function BandeauIndicateurs({ indicateurs }: { indicateurs: Indicateur[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px border-y border-t-slate-900 border-b-slate-200 bg-slate-200 lg:grid-cols-4">
      {indicateurs.map((indicateur) => (
        <div key={indicateur.libelle} className="bg-white px-5 py-5">
          <dt className="text-sm text-slate-600">{indicateur.libelle}</dt>
          <dd className="mt-1">
            <span className="text-4xl font-semibold tracking-tight tabular-nums text-slate-900">{indicateur.valeur}</span>
            {indicateur.unite && <span className="ml-1.5 text-base text-slate-500">{indicateur.unite}</span>}
          </dd>
          {indicateur.detail && <dd className="mt-1 text-sm text-slate-500">{indicateur.detail}</dd>}
        </div>
      ))}
    </dl>
  )
}
