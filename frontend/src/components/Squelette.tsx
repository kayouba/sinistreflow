/**
 * Squelettes de chargement : la forme de la page apparaît tout de suite, à la place d'un simple spinner.
 * L'utilisateur voit ce qui arrive, et la page ne « saute » pas quand les données s'affichent.
 * role="status" + texte masqué : les lecteurs d'écran annoncent le chargement.
 */

function Bloc({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-slate-200 ${className}`} />
}

export function SqueletteListe({ lignes = 5, libelle }: { lignes?: number; libelle: string }) {
  return (
    <div role="status" className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
      <span className="sr-only">{libelle}</span>
      {Array.from({ length: lignes }, (_, index) => (
        <div key={index} className="flex items-center gap-6 px-5 py-4">
          <Bloc className="h-4 w-32" />
          <Bloc className="h-4 flex-1" />
          <Bloc className="h-4 w-20" />
          <Bloc className="h-5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  )
}

export function SqueletteDossier({ libelle }: { libelle: string }) {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{libelle}</span>
      <Bloc className="h-8 w-64" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2">
          {Array.from({ length: 6 }, (_, index) => (
            <Bloc key={index} className="h-4 w-full" />
          ))}
        </div>
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-6">
          <Bloc className="h-9 w-full" />
          <Bloc className="h-9 w-full" />
        </div>
      </div>
    </div>
  )
}

export function SqueletteIndicateurs({ libelle }: { libelle: string }) {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{libelle}</span>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
            <Bloc className="h-4 w-32" />
            <Bloc className="h-8 w-16" />
          </div>
        ))}
      </div>
      <Bloc className="h-72 w-full rounded-lg" />
    </div>
  )
}
