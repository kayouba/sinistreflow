import { Icone } from '../../../components/Icone'
import type { SinistreDetail } from '../../../types/api'
import { etapesProgression, type EtatEtape } from './progression'

const PASTILLE: Record<EtatEtape, string> = {
  terminee: 'border-primaire bg-primaire text-white',
  courante: 'border-primaire bg-white text-primaire ring-4 ring-primaire-clair',
  'a-venir': 'border-slate-300 bg-white text-slate-400',
  'sans-objet': 'border-dashed border-slate-300 bg-slate-50 text-slate-400',
}

/** Frise de progression : où en est le dossier dans son cycle de vie, en un coup d'œil. */
export function ProgressionDossier({ sinistre }: { sinistre: SinistreDetail }) {
  const etapes = etapesProgression(sinistre)

  return (
    <ol className="grid gap-4 sm:grid-cols-5 sm:gap-0">
      {etapes.map((etape, index) => (
        <li
          key={etape.libelle}
          aria-current={etape.etat === 'courante' ? 'step' : undefined}
          className="relative flex items-center gap-3 sm:flex-col sm:text-center"
        >
          {/* Trait de liaison vers l'étape suivante (sur grand écran) */}
          {index < etapes.length - 1 && (
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-4 hidden h-px w-full sm:block ${
                etape.etat === 'terminee' ? 'bg-primaire' : 'bg-slate-200'
              }`}
            />
          )}
          <span
            className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-semibold ${PASTILLE[etape.etat]}`}
          >
            {etape.etat === 'terminee' ? <Icone nom="coche" /> : index + 1}
          </span>
          <span className="sm:mt-2">
            <span className={`block text-sm font-medium ${etape.etat === 'a-venir' || etape.etat === 'sans-objet' ? 'text-slate-400' : 'text-slate-900'}`}>
              {etape.libelle}
            </span>
            {etape.precision && (
              <span className={`block text-xs ${etape.precision === 'Refusé' ? 'text-red-700' : 'text-slate-500'}`}>
                {etape.precision}
              </span>
            )}
            <span className="sr-only">
              {etape.etat === 'terminee' ? ' (terminée)' : etape.etat === 'courante' ? ' (en cours)' : etape.etat === 'sans-objet' ? '' : ' (à venir)'}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}
