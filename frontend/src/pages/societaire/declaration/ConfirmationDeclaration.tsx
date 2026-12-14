import { LienBouton } from '../../../components/Bouton'
import { BoutonCopier } from '../../../components/BoutonCopier'
import { Icone } from '../../../components/Icone'
import { StatusBadge } from '../../../components/StatusBadge'
import type { SinistreDetail } from '../../../types/api'

/** Affichée après l'enregistrement : la référence est l'information que le sociétaire doit retenir. */
export function ConfirmationDeclaration({ sinistre }: { sinistre: SinistreDetail }) {
  return (
    <section
      aria-labelledby="titre-confirmation"
      className="mx-auto max-w-xl rounded-md border border-slate-300 bg-white p-8 text-center"
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
        <Icone nom="coche" className="h-6 w-6" />
      </span>
      <h2 id="titre-confirmation" className="mt-4 text-xl font-semibold text-slate-900">
        Votre sinistre a bien été déclaré
      </h2>
      <p className="mt-4 text-sm text-slate-600">Référence de votre dossier</p>
      <p className="mt-1 font-mono text-2xl font-semibold tracking-wide text-primaire">{sinistre.reference}</p>
      <div className="mt-3 flex items-center justify-center gap-3">
        <StatusBadge statut={sinistre.statut} />
        <BoutonCopier texte={sinistre.reference} libelle="Copier la référence" />
      </div>
      <p className="mt-4 text-sm text-slate-600">
        Conservez cette référence : elle vous sera demandée pour toute question sur votre dossier.
      </p>
      {sinistre.declarationTardive && (
        <p className="mt-4 rounded-md bg-amber-50 p-3 text-left text-sm text-amber-900">
          Votre déclaration a été faite au-delà du délai prévu par votre contrat. Elle est bien enregistrée et sera
          examinée par votre gestionnaire.
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <LienBouton to={`/societaire/sinistres/${sinistre.id}`}>Suivre ce dossier</LienBouton>
        <LienBouton to="/societaire/sinistres" variante="secondaire">
          Retour à mes sinistres
        </LienBouton>
      </div>
    </section>
  )
}
