import { useFormContext } from 'react-hook-form'
import { formaterDate, formaterMontant, LIBELLES_TYPE_CONTRAT, LIBELLES_TYPE_SINISTRE } from '../../../libelles'
import type { Contrat } from '../../../types/api'
import type { ValeursFormulaire } from './schema'

/** Étape 1 : choix du contrat, présenté sous forme de cartes à bouton radio. */
export function EtapeContrat({ contrats }: { contrats: Contrat[] }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ValeursFormulaire>()

  return (
    <fieldset aria-describedby="contrat-erreur">
      <legend className="mb-3 text-sm font-medium text-slate-800">Sur quel contrat le sinistre est-il survenu ?</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {contrats.map((contrat) => {
          const actif = contrat.statut === 'ACTIF'
          return (
            <label
              key={contrat.id}
              className={`relative flex gap-3 rounded-lg border p-4 ${
                actif
                  ? 'cursor-pointer border-slate-300 bg-white hover:border-primaire has-checked:border-primaire has-checked:bg-primaire-clair has-checked:ring-1 has-checked:ring-primaire has-focus-visible:ring-2 has-focus-visible:ring-primaire/40'
                  : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              <input
                type="radio"
                value={String(contrat.id)}
                disabled={!actif}
                className="mt-1 accent-primaire"
                {...register('contratId')}
              />
              <span className="text-sm">
                <span className="block font-semibold text-slate-900">{LIBELLES_TYPE_CONTRAT[contrat.type]}</span>
                <span className="block font-mono text-xs text-slate-600">{contrat.numero}</span>
                {actif ? (
                  <>
                    <span className="mt-2 block text-slate-600">
                      Garanties : {contrat.garanties.map((g) => LIBELLES_TYPE_SINISTRE[g]).join(', ')}
                    </span>
                    <span className="mt-1 block text-slate-600">
                      Franchise <span className="tabular-nums">{formaterMontant(contrat.franchise)}</span>, plafond{' '}
                      <span className="tabular-nums">{formaterMontant(contrat.plafond)}</span>
                    </span>
                  </>
                ) : (
                  <span className="mt-2 block">Contrat résilié le {formaterDate(contrat.dateFin)} : déclaration impossible.</span>
                )}
              </span>
            </label>
          )
        })}
      </div>
      <p id="contrat-erreur" className="mt-2 text-sm text-red-700">
        {errors.contratId?.message}
      </p>
    </fieldset>
  )
}
