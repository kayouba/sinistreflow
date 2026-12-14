import { useState, type FormEvent } from 'react'
import { Bouton } from '../../../components/Bouton'
import { CLASSES_CHAMP, ChampFormulaire, idDescription } from '../../../components/ChampFormulaire'
import { EtatChargement, MessageErreur } from '../../../components/EtatsEcran'
import { useChangerStatut, useTransitionsPossibles } from '../../../hooks/useSinistres'
import { formaterMontant, LIBELLES_ACTION, LIBELLES_STATUT } from '../../../libelles'
import type { SinistreDetail, StatutSinistre } from '../../../types/api'

/**
 * Actions du gestionnaire sur un dossier. Les boutons sont construits à partir de la réponse de
 * GET /transitions-possibles : l'interface ne propose jamais une transition que le backend refuserait.
 * Un seul champ (le commentaire) : un useState suffit, React Hook Form serait disproportionné ici.
 */
export function PanneauInstruction({ sinistre }: { sinistre: SinistreDetail }) {
  const transitions = useTransitionsPossibles(sinistre.id)
  const changement = useChangerStatut(sinistre.id)

  const [actionChoisie, setActionChoisie] = useState<StatutSinistre | null>(null)
  const [commentaire, setCommentaire] = useState('')
  const [erreurMotif, setErreurMotif] = useState<string | null>(null)
  const [dernierStatutApplique, setDernierStatutApplique] = useState<StatutSinistre | null>(null)

  const motifObligatoire = actionChoisie === 'REFUSE'

  function choisir(statut: StatutSinistre | null) {
    setActionChoisie(statut)
    setCommentaire('')
    setErreurMotif(null)
    setDernierStatutApplique(null)
    changement.reset()
  }

  function valider(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault()
    if (!actionChoisie) {
      return
    }
    const texte = commentaire.trim()
    if (motifObligatoire && texte === '') {
      setErreurMotif('Le motif du refus est obligatoire.')
      return
    }
    changement.mutate(
      { statut: actionChoisie, commentaire: texte === '' ? undefined : texte },
      {
        onSuccess: () => {
          setDernierStatutApplique(actionChoisie)
          setActionChoisie(null)
          setCommentaire('')
        },
        onError: (erreur) => {
          // Transition devenue impossible : on revient à la liste des actions, rechargée avec l'état réel
          if (erreur.status === 409) {
            setActionChoisie(null)
          }
        },
      },
    )
  }

  if (transitions.isPending) {
    return <EtatChargement message="Chargement des actions…" />
  }
  if (transitions.isError) {
    return (
      <MessageErreur titre="Actions indisponibles" message={transitions.error.message} onReessayer={() => transitions.refetch()} />
    )
  }

  return (
    <div className="space-y-4">
      {dernierStatutApplique && (
        <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-900">
          Le dossier est passé au statut « {LIBELLES_STATUT[dernierStatutApplique]} ».
        </p>
      )}

      {changement.isError && changement.error.status === 409 && (
        <MessageErreur titre="Le dossier a été modifié entre-temps" message={changement.error.message}>
          <p className="text-red-800">Son état actuel est affiché ; choisissez à nouveau une action.</p>
        </MessageErreur>
      )}

      {transitions.data.length === 0 && (
        <p className="text-sm text-slate-600">Dossier clos : plus aucune action n'est possible.</p>
      )}

      {actionChoisie === null && transitions.data.length > 0 && (
        <div className="flex flex-col gap-2">
          {transitions.data.map((statut) => (
            <Bouton
              key={statut}
              variante={statut === 'REFUSE' ? 'danger' : statut === transitions.data[0] ? 'primaire' : 'secondaire'}
              onClick={() => choisir(statut)}
            >
              {LIBELLES_ACTION[statut]}
            </Bouton>
          ))}
        </div>
      )}

      {actionChoisie !== null && (
        <form noValidate onSubmit={valider} className="space-y-4">
          <p className="text-sm font-semibold text-slate-900">{LIBELLES_ACTION[actionChoisie]}</p>

          {actionChoisie === 'INDEMNISE' && (
            <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-700">
              Le montant sera calculé par le système : montant estimé{' '}
              <span className="font-mono">{formaterMontant(sinistre.montantEstime)}</span> moins la franchise{' '}
              <span className="font-mono">{formaterMontant(sinistre.contrat.franchise)}</span>, dans la limite du plafond{' '}
              <span className="font-mono">{formaterMontant(sinistre.contrat.plafond)}</span>.
            </p>
          )}

          <ChampFormulaire
            id="commentaire"
            libelle={motifObligatoire ? 'Motif du refus (obligatoire)' : 'Commentaire (facultatif)'}
            aide={motifObligatoire ? 'Ce motif sera visible par le sociétaire.' : undefined}
            erreur={erreurMotif ?? undefined}
          >
            <textarea
              id="commentaire"
              rows={3}
              value={commentaire}
              onChange={(evenement) => setCommentaire(evenement.target.value)}
              aria-invalid={erreurMotif ? true : undefined}
              aria-describedby={idDescription('commentaire')}
              autoFocus
              className={CLASSES_CHAMP}
            />
          </ChampFormulaire>

          {changement.isError && changement.error.status !== 409 && (
            <MessageErreur titre="L'action n'a pas pu être enregistrée" message={changement.error.message} />
          )}

          <div className="flex gap-2">
            <Bouton type="submit" variante={motifObligatoire ? 'danger' : 'primaire'} disabled={changement.isPending}>
              {changement.isPending ? 'Enregistrement…' : 'Confirmer'}
            </Bouton>
            <Bouton variante="secondaire" onClick={() => choisir(null)} disabled={changement.isPending}>
              Annuler
            </Bouton>
          </div>
        </form>
      )}
    </div>
  )
}
