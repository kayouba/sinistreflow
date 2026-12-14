import { useFormContext } from 'react-hook-form'
import { CLASSES_CHAMP, ChampFormulaire, idDescription } from '../../../components/ChampFormulaire'
import { aujourdhuiIso, LIBELLES_TYPE_SINISTRE } from '../../../libelles'
import type { Contrat } from '../../../types/api'
import type { ValeursFormulaire } from './schema'

/** Étape 2 : seules les garanties du contrat choisi sont proposées comme type de sinistre. */
export function EtapeCirconstances({ contrat }: { contrat: Contrat }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ValeursFormulaire>()

  // Raccourci pour les attributs d'accessibilité communs à chaque champ
  const accessibilite = (champ: keyof ValeursFormulaire) => ({
    id: champ,
    'aria-invalid': errors[champ] ? true : undefined,
    'aria-describedby': idDescription(champ),
  })

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <ChampFormulaire id="type" libelle="Type de sinistre" erreur={errors.type?.message}>
        <select {...accessibilite('type')} {...register('type')} defaultValue="" className={CLASSES_CHAMP}>
          <option value="" disabled>
            Choisir…
          </option>
          {contrat.garanties.map((garantie) => (
            <option key={garantie} value={garantie}>
              {LIBELLES_TYPE_SINISTRE[garantie]}
            </option>
          ))}
        </select>
      </ChampFormulaire>

      <ChampFormulaire
        id="dateSurvenance"
        libelle="Date de survenance"
        aide="Le jour où le sinistre s'est produit."
        erreur={errors.dateSurvenance?.message}
      >
        <input type="date" max={aujourdhuiIso()} {...accessibilite('dateSurvenance')} {...register('dateSurvenance')} className={CLASSES_CHAMP} />
      </ChampFormulaire>

      <div className="sm:col-span-2">
        <ChampFormulaire id="lieu" libelle="Lieu" aide="Adresse ou lieu-dit, ville." erreur={errors.lieu?.message}>
          <input type="text" autoComplete="off" {...accessibilite('lieu')} {...register('lieu')} className={CLASSES_CHAMP} />
        </ChampFormulaire>
      </div>

      <div className="sm:col-span-2">
        <ChampFormulaire
          id="description"
          libelle="Circonstances"
          aide="Décrivez ce qui s'est passé et les dommages constatés."
          erreur={errors.description?.message}
        >
          <textarea rows={4} {...accessibilite('description')} {...register('description')} className={CLASSES_CHAMP} />
        </ChampFormulaire>
      </div>

      <ChampFormulaire
        id="montantEstime"
        libelle="Montant estimé des dommages"
        aide="Votre estimation, en euros. Elle sera vérifiée lors de l'instruction."
        erreur={errors.montantEstime?.message}
      >
        <div className="relative">
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            {...accessibilite('montantEstime')}
            {...register('montantEstime')}
            className={`${CLASSES_CHAMP} pr-8 tabular-nums`}
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500">
            €
          </span>
        </div>
      </ChampFormulaire>
    </div>
  )
}
