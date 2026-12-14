import { useFormContext } from 'react-hook-form'
import { Information, ListeInformations } from '../../../components/ListeInformations'
import { formaterDate, formaterMontant, LIBELLES_TYPE_CONTRAT, LIBELLES_TYPE_SINISTRE } from '../../../libelles'
import type { Contrat } from '../../../types/api'
import type { ValeursFormulaire } from './schema'

/** Étape 3 : relecture avant envoi. getValues() lit les valeurs sans abonner le composant aux changements. */
export function EtapeRecapitulatif({ contrat }: { contrat: Contrat }) {
  const valeurs = useFormContext<ValeursFormulaire>().getValues()
  const montant = Number(valeurs.montantEstime.replace(',', '.'))

  return (
    <div>
      <p className="mb-2 text-sm text-slate-600">Vérifiez les informations avant de confirmer votre déclaration.</p>
      <ListeInformations>
        <Information large terme="Contrat">
          {LIBELLES_TYPE_CONTRAT[contrat.type]} <span className="font-mono text-slate-600">{contrat.numero}</span>
        </Information>
        <Information large terme="Type de sinistre">{LIBELLES_TYPE_SINISTRE[valeurs.type]}</Information>
        <Information large terme="Date de survenance">{formaterDate(valeurs.dateSurvenance)}</Information>
        <Information large terme="Lieu">{valeurs.lieu}</Information>
        <Information large terme="Circonstances">
          <span className="whitespace-pre-line">{valeurs.description}</span>
        </Information>
        <Information large terme="Montant estimé">
          <span className="tabular-nums">{formaterMontant(montant)}</span>
        </Information>
      </ListeInformations>
      <p className="mt-4 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
        Rappel de votre contrat : franchise de <span className="tabular-nums">{formaterMontant(contrat.franchise)}</span>,
        indemnisation plafonnée à <span className="tabular-nums">{formaterMontant(contrat.plafond)}</span> par sinistre.
      </p>
    </div>
  )
}
