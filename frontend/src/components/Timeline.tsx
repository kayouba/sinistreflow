import { formaterDateHeure } from '../libelles'
import type { Historique } from '../types/api'
import { StatusBadge } from './StatusBadge'

/**
 * Frise chronologique de l'historique d'un dossier, de la déclaration au statut actuel.
 * C'est la traçabilité du dossier : qui a fait quoi, quand, et pourquoi.
 */
export function Timeline({ historique }: { historique: Historique[] }) {
  return (
    <ol className="relative">
      {historique.map((ligne, index) => {
        const derniere = index === historique.length - 1
        return (
          <li key={`${ligne.date}-${ligne.nouveauStatut}`} className="relative flex gap-4 pb-6 last:pb-0">
            {/* Trait vertical entre deux points (absent après le dernier) */}
            {!derniere && <span aria-hidden="true" className="absolute left-[7px] top-5 h-full w-0.5 bg-slate-200" />}
            <span
              aria-hidden="true"
              className={`relative mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                derniere ? 'border-primaire bg-primaire' : 'border-slate-300 bg-white'
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <StatusBadge statut={ligne.nouveauStatut} />
                <time dateTime={ligne.date} className="font-mono text-xs text-slate-500">
                  {formaterDateHeure(ligne.date)}
                </time>
                {derniere && <span className="text-xs font-medium text-primaire">Statut actuel</span>}
              </div>
              <p className="mt-1 text-sm text-slate-600">Par {ligne.auteur}</p>
              {ligne.commentaire && <p className="mt-1 text-sm text-slate-900">{ligne.commentaire}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
