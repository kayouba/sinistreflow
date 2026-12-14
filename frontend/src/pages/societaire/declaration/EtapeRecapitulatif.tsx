import type { ReactNode } from 'react'
import { useFormContext } from 'react-hook-form'
import { formaterDate, formaterMontant, LIBELLES_TYPE_CONTRAT, LIBELLES_TYPE_SINISTRE } from '../../../libelles'
import type { Contrat } from '../../../types/api'
import type { ValeursFormulaire } from './schema'

function Ligne({ terme, children }: { terme: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
      <dt className="text-sm text-slate-500">{terme}</dt>
      <dd className="text-sm text-slate-900">{children}</dd>
    </div>
  )
}

/** Étape 3 : relecture avant envoi. getValues() lit les valeurs sans abonner le composant aux changements. */
export function EtapeRecapitulatif({ contrat }: { contrat: Contrat }) {
  const valeurs = useFormContext<ValeursFormulaire>().getValues()
  const montant = Number(valeurs.montantEstime.replace(',', '.'))

  return (
    <div>
      <p className="mb-2 text-sm text-slate-600">Vérifiez les informations avant de confirmer votre déclaration.</p>
      <dl className="divide-y divide-slate-200">
        <Ligne terme="Contrat">
          {LIBELLES_TYPE_CONTRAT[contrat.type]} <span className="font-mono text-slate-600">{contrat.numero}</span>
        </Ligne>
        <Ligne terme="Type de sinistre">{LIBELLES_TYPE_SINISTRE[valeurs.type]}</Ligne>
        <Ligne terme="Date de survenance">{formaterDate(valeurs.dateSurvenance)}</Ligne>
        <Ligne terme="Lieu">{valeurs.lieu}</Ligne>
        <Ligne terme="Circonstances">
          <span className="whitespace-pre-line">{valeurs.description}</span>
        </Ligne>
        <Ligne terme="Montant estimé">
          <span className="font-mono">{formaterMontant(montant)}</span>
        </Ligne>
      </dl>
      <p className="mt-4 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
        Rappel de votre contrat : franchise de <span className="font-mono">{formaterMontant(contrat.franchise)}</span>,
        indemnisation plafonnée à <span className="font-mono">{formaterMontant(contrat.plafond)}</span> par sinistre.
      </p>
    </div>
  )
}
