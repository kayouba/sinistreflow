import { Link, useParams } from 'react-router'
import { BoutonCopier } from '../../components/BoutonCopier'
import { Section } from '../../components/Section'
import { DossierIntrouvable } from '../../components/DossierIntrouvable'
import { EnTetePage } from '../../components/EnTetePage'
import { MessageErreur } from '../../components/EtatsEcran'
import { Icone } from '../../components/Icone'
import { Information, ListeInformations } from '../../components/ListeInformations'
import { SqueletteDossier } from '../../components/Squelette'
import { StatusBadge } from '../../components/StatusBadge'
import { Timeline } from '../../components/Timeline'
import { estIdentifiantValide, useSinistre } from '../../hooks/useSinistres'
import { useTitrePage } from '../../hooks/useTitrePage'
import {
  formaterDate,
  formaterMontant,
  LIBELLES_TYPE_CONTRAT,
  LIBELLES_TYPE_SINISTRE,
} from '../../libelles'
import { PanneauInstruction } from './dossier/PanneauInstruction'

export function DetailDossier() {
  const id = Number(useParams().id)
  const requete = useSinistre(id)
  useTitrePage(requete.data ? `Dossier ${requete.data.reference}` : 'Dossier')

  const lienRetour = (
    <Link to="/gestionnaire/dossiers" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primaire hover:underline">
      <Icone nom="retour" />
      Retour aux dossiers
    </Link>
  )

  if (!estIdentifiantValide(id) || requete.error?.status === 404) {
    return <DossierIntrouvable lienRetour="/gestionnaire/dossiers" libelleRetour="Retour aux dossiers" />
  }
  if (requete.isPending) {
    return <SqueletteDossier libelle="Chargement du dossier…" />
  }
  if (requete.isError) {
    return <MessageErreur titre="Impossible d'afficher le dossier" message={requete.error.message} onReessayer={() => requete.refetch()} />
  }

  const sinistre = requete.data
  const contrat = sinistre.contrat

  return (
    <>
      {lienRetour}
      <EnTetePage
        titre={<span className="font-mono">{sinistre.reference}</span>}
        description={`${LIBELLES_TYPE_SINISTRE[sinistre.type]} · ${contrat.titulaire}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <BoutonCopier texte={sinistre.reference} libelle="Copier" />
            {sinistre.declarationTardive && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900 ring-1 ring-inset ring-amber-300">
                Déclaration tardive
              </span>
            )}
            <StatusBadge statut={sinistre.statut} />
          </div>
        }
      />

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <Section titre="Informations du sinistre">
            <ListeInformations>
              <Information large terme="Type">{LIBELLES_TYPE_SINISTRE[sinistre.type]}</Information>
              <Information large terme="Date de survenance">{formaterDate(sinistre.dateSurvenance)}</Information>
              <Information large terme="Date de déclaration">
                {formaterDate(sinistre.dateDeclaration)}
                {sinistre.declarationTardive && (
                  <span className="ml-2 text-amber-800">(au-delà du délai de déclaration)</span>
                )}
              </Information>
              <Information large terme="Lieu">{sinistre.lieu}</Information>
              <Information large terme="Circonstances">
                <span className="whitespace-pre-line">{sinistre.description}</span>
              </Information>
              <Information large terme="Montant estimé">
                <span className="tabular-nums">{formaterMontant(sinistre.montantEstime)}</span>
              </Information>
              <Information large terme="Montant indemnisé">
                {sinistre.montantIndemnise === null ? (
                  <span className="text-slate-500">Non calculé</span>
                ) : (
                  <span className="font-semibold tabular-nums text-emerald-800">{formaterMontant(sinistre.montantIndemnise)}</span>
                )}
              </Information>
            </ListeInformations>
          </Section>

          <Section titre="Historique">
            <Timeline historique={sinistre.historique} />
          </Section>
        </div>

        <div className="space-y-10">
          <Section titre="Instruction" encadree>
            {/* key : un autre dossier repart d'un panneau vierge (action choisie, commentaire...) */}
            <PanneauInstruction key={sinistre.id} sinistre={sinistre} />
          </Section>

          <Section titre="Contrat">
            <ListeInformations>
              <Information terme="Numéro">
                <span className="font-mono">{contrat.numero}</span>
              </Information>
              <Information terme="Type">{LIBELLES_TYPE_CONTRAT[contrat.type]}</Information>
              <Information terme="Titulaire">{contrat.titulaire}</Information>
              <Information terme="Période">
                du {formaterDate(contrat.dateDebut)} au {formaterDate(contrat.dateFin)}
                {contrat.statut === 'RESILIE' && <span className="ml-1 text-red-700">(résilié)</span>}
              </Information>
              <Information terme="Garanties">
                {contrat.garanties.map((garantie) => LIBELLES_TYPE_SINISTRE[garantie]).join(', ')}
              </Information>
              <Information terme="Franchise / plafond">
                <span className="tabular-nums">
                  {formaterMontant(contrat.franchise)} / {formaterMontant(contrat.plafond)}
                </span>
              </Information>
            </ListeInformations>
          </Section>
        </div>
      </div>
    </>
  )
}
