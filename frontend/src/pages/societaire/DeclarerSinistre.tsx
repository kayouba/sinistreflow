import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { BarreEtapes } from '../../components/BarreEtapes'
import { Bouton } from '../../components/Bouton'
import { EnTetePage } from '../../components/EnTetePage'
import { EtatChargement, EtatVide, MessageErreur } from '../../components/EtatsEcran'
import { useContrats } from '../../hooks/useContrats'
import { useDeclarerSinistre } from '../../hooks/useSinistres'
import { useTitrePage } from '../../hooks/useTitrePage'
import { SOCIETAIRE_COURANT } from '../../roles'
import { ConfirmationDeclaration } from './declaration/ConfirmationDeclaration'
import { EtapeCirconstances } from './declaration/EtapeCirconstances'
import { EtapeContrat } from './declaration/EtapeContrat'
import { EtapeRecapitulatif } from './declaration/EtapeRecapitulatif'
import {
  CHAMPS_PAR_ETAPE,
  ETAPES,
  schemaDeclaration,
  VALEURS_INITIALES,
  versDeclarationRequest,
  type ValeursFormulaire,
  type ValeursValidees,
} from './declaration/schema'

const DERNIERE_ETAPE = ETAPES.length - 1

/**
 * Un seul formulaire React Hook Form pour les trois étapes : les valeurs sont conservées
 * quand on revient en arrière. Chaque étape ne valide que ses propres champs avant d'avancer.
 */
export function DeclarerSinistre() {
  const [etape, setEtape] = useState(0)
  const contrats = useContrats(SOCIETAIRE_COURANT)
  const declaration = useDeclarerSinistre()
  useTitrePage('Déclarer un sinistre')

  // Équivalent d'un FormGroup Angular, avec le schéma Zod comme validateur.
  // Types : valeurs pendant la saisie, contexte (inutilisé), valeurs après validation.
  const formulaire = useForm<ValeursFormulaire, unknown, ValeursValidees>({
    resolver: zodResolver(schemaDeclaration),
    defaultValues: VALEURS_INITIALES,
    mode: 'onTouched', // une erreur s'affiche quand on quitte le champ, puis se met à jour à la frappe
  })

  // watch() fait se réafficher le composant quand le contrat choisi change
  const contratId = formulaire.watch('contratId')
  const contrat = contrats.data?.find((c) => String(c.id) === contratId)

  // À chaque changement d'étape, le focus va sur le titre de l'étape (utile au clavier et aux lecteurs d'écran)
  const titreEtape = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    titreEtape.current?.focus()
  }, [etape])

  async function allerEtapeSuivante() {
    // shouldFocus : en cas d'erreur, le curseur va directement sur le premier champ invalide
    const etapeValide = await formulaire.trigger(CHAMPS_PAR_ETAPE[etape], { shouldFocus: true })
    if (!etapeValide) {
      return
    }
    // Si l'on a changé de contrat, le type déjà choisi n'est peut-être plus couvert : on l'efface
    const type = formulaire.getValues('type')
    if (etape === 0 && type && contrat && !contrat.garanties.includes(type)) {
      formulaire.resetField('type')
    }
    setEtape(etape + 1)
  }

  function revenirA(etapeCible: number) {
    declaration.reset() // efface un éventuel message d'erreur de l'API
    setEtape(etapeCible)
  }

  function envoyer(valeurs: ValeursValidees) {
    declaration.mutate(versDeclarationRequest(valeurs))
  }

  // La touche Entrée soumet le formulaire HTML : avant la dernière étape, elle fait seulement avancer
  function surSoumission(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault()
    if (etape < DERNIERE_ETAPE) {
      void allerEtapeSuivante()
    } else {
      void formulaire.handleSubmit(envoyer)()
    }
  }

  if (declaration.isSuccess) {
    return <ConfirmationDeclaration sinistre={declaration.data} />
  }

  return (
    <>
      <EnTetePage titre="Déclarer un sinistre" description="Votre déclaration est transmise à votre gestionnaire dès sa confirmation." />

      <div className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <BarreEtapes etapes={ETAPES} etapeCourante={etape} />

        {contrats.isPending && <EtatChargement message="Chargement de vos contrats…" />}

        {contrats.isError && (
          <MessageErreur
            titre="Impossible de charger vos contrats"
            message={contrats.error.message}
            onReessayer={() => contrats.refetch()}
          />
        )}

        {contrats.data?.length === 0 && (
          <EtatVide titre="Aucun contrat" message="Vous n'avez aucun contrat sur lequel déclarer un sinistre." />
        )}

        {contrats.data && contrats.data.length > 0 && (
          // FormProvider rend le formulaire accessible aux composants d'étape via useFormContext()
          <FormProvider {...formulaire}>
            <form noValidate onSubmit={surSoumission}>
              <h2 ref={titreEtape} tabIndex={-1} className="mb-4 text-lg font-semibold text-slate-900 focus:outline-none">
                {ETAPES[etape]}
              </h2>

              {etape === 0 && <EtapeContrat contrats={contrats.data} />}
              {etape === 1 && contrat && <EtapeCirconstances contrat={contrat} />}
              {etape === 2 && contrat && <EtapeRecapitulatif contrat={contrat} />}

              {declaration.isError && (
                <div className="mt-6">
                  <MessageErreur
                    titre={declaration.error.status === 422 ? 'Déclaration refusée' : "La déclaration n'a pas pu être enregistrée"}
                    message={declaration.error.message}
                  >
                    <Bouton variante="secondaire" onClick={() => revenirA(1)}>
                      Modifier les circonstances
                    </Bouton>
                  </MessageErreur>
                </div>
              )}

              <div className="mt-8 flex justify-between gap-3 border-t border-slate-200 pt-6">
                {etape > 0 ? (
                  <Bouton variante="secondaire" onClick={() => revenirA(etape - 1)}>
                    Précédent
                  </Bouton>
                ) : (
                  <span />
                )}
                <Bouton type="submit" disabled={declaration.isPending}>
                  {etape < DERNIERE_ETAPE ? 'Suivant' : declaration.isPending ? 'Envoi en cours…' : 'Confirmer la déclaration'}
                </Bouton>
              </div>
            </form>
          </FormProvider>
        )}
      </div>
    </>
  )
}
