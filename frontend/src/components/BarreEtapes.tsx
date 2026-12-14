import { Icone } from './Icone'

interface BarreEtapesProps {
  etapes: readonly string[]
  /** Index de l'étape affichée, à partir de 0. */
  etapeCourante: number
}

/** Indicateur de progression d'un formulaire en plusieurs étapes. */
export function BarreEtapes({ etapes, etapeCourante }: BarreEtapesProps) {
  const pourcentage = ((etapeCourante + 1) / etapes.length) * 100

  return (
    <div className="mb-6">
      <p className="mb-2 text-sm text-slate-600">
        Étape {etapeCourante + 1} sur {etapes.length}
      </p>
      <div
        role="progressbar"
        aria-label="Progression de la déclaration"
        aria-valuemin={1}
        aria-valuemax={etapes.length}
        aria-valuenow={etapeCourante + 1}
        className="h-1.5 overflow-hidden rounded-full bg-slate-200"
      >
        <div className="h-full rounded-full bg-primaire transition-all duration-300" style={{ width: `${pourcentage}%` }} />
      </div>
      <ol className="mt-3 grid grid-cols-3 gap-2 text-sm">
        {etapes.map((libelle, index) => {
          const terminee = index < etapeCourante
          const courante = index === etapeCourante
          return (
            <li
              key={libelle}
              aria-current={courante ? 'step' : undefined}
              className={`flex items-center gap-2 ${courante ? 'font-semibold text-primaire' : terminee ? 'text-slate-700' : 'text-slate-400'}`}
            >
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                  courante || terminee ? 'bg-primaire text-white' : 'border border-slate-300 bg-white'
                }`}
              >
                {terminee ? <Icone nom="coche" className="h-3.5 w-3.5" /> : index + 1}
              </span>
              {libelle}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
