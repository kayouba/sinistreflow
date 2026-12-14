import { Link, useParams } from 'react-router'
import { BoutonCopier } from '../../components/BoutonCopier'
import { Carte } from '../../components/Carte'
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
import { formaterDate, formaterMontant, LIBELLES_TYPE_SINISTRE } from '../../libelles'
import type { StatutSinistre } from '../../types/api'
import { ProgressionDossier } from './suivi/ProgressionDossier'

/** Ce que signifie chaque statut, expliqué au sociétaire sans jargon interne. */
const EXPLICATIONS: Record<StatutSinistre, string> = {
  DECLARE: 'Votre déclaration a bien été reçue. Elle va être prise en charge par un gestionnaire.',
  EN_INSTRUCTION: 'Un gestionnaire étudie votre dossier au regard des garanties de votre contrat.',
  EXPERTISE: 'Un expert a été missionné pour évaluer les dommages. Il pourra vous contacter pour convenir d’un rendez-vous.',
  ACCEPTE: 'Votre sinistre est pris en charge. Le montant de votre indemnisation va être calculé.',
  REFUSE: 'Votre sinistre n’a pas pu être pris en charge. Le motif est indiqué dans l’historique.',
  INDEMNISE: 'Votre indemnisation a été calculée et versée.',
  CLOS: 'Votre dossier est clos.',
}

export function SuiviSinistre() {
  // Équivalent de ActivatedRoute.snapshot.paramMap.get('id') en Angular
  const id = Number(useParams().id)
  const requete = useSinistre(id)
  useTitrePage(requete.data ? `Suivi ${requete.data.reference}` : 'Suivi du dossier')

  if (!estIdentifiantValide(id) || requete.error?.status === 404) {
    return <DossierIntrouvable lienRetour="/societaire/sinistres" libelleRetour="Retour à mes sinistres" />
  }
  if (requete.isPending) {
    return <SqueletteDossier libelle="Chargement de votre dossier…" />
  }
  if (requete.isError) {
    return <MessageErreur titre="Impossible d'afficher votre dossier" message={requete.error.message} onReessayer={() => requete.refetch()} />
  }

  const sinistre = requete.data
  const contrat = sinistre.contrat

  return (
    <>
      <Link to="/societaire/sinistres" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primaire hover:underline">
        <Icone nom="retour" />
        Retour à mes sinistres
      </Link>
      <EnTetePage
        titre={<span className="font-mono">{sinistre.reference}</span>}
        description={`${LIBELLES_TYPE_SINISTRE[sinistre.type]} survenu le ${formaterDate(sinistre.dateSurvenance)}`}
        actions={
          <div className="flex items-center gap-3">
            <BoutonCopier texte={sinistre.reference} libelle="Copier la référence" />
            <StatusBadge statut={sinistre.statut} />
          </div>
        }
      />

      <div className="space-y-6">
        <Carte titre="Où en est votre dossier ?">
          <ProgressionDossier sinistre={sinistre} />
          <p className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-700">{EXPLICATIONS[sinistre.statut]}</p>
          {sinistre.montantIndemnise !== null && (
            <div className="mt-4 rounded-lg bg-emerald-50 p-4 ring-1 ring-inset ring-emerald-200">
              <p className="text-sm text-emerald-900">Montant de votre indemnisation</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-800">
                {formaterMontant(sinistre.montantIndemnise)}
              </p>
              <p className="mt-2 text-xs text-emerald-900">
                Calculé sur votre estimation de <span className="font-mono">{formaterMontant(sinistre.montantEstime)}</span>,
                après déduction de la franchise de <span className="font-mono">{formaterMontant(contrat.franchise)}</span>, dans
                la limite du plafond de <span className="font-mono">{formaterMontant(contrat.plafond)}</span>.
              </p>
            </div>
          )}
        </Carte>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Carte titre="Historique du dossier">
              <Timeline historique={sinistre.historique} />
            </Carte>
          </div>
          <div className="lg:col-span-2">
            <Carte titre="Votre déclaration">
              <ListeInformations>
                <Information terme="Contrat">
                  <span className="font-mono">{contrat.numero}</span>
                </Information>
                <Information terme="Déclaré le">{formaterDate(sinistre.dateDeclaration)}</Information>
                <Information terme="Lieu">{sinistre.lieu}</Information>
                <Information terme="Circonstances">
                  <span className="whitespace-pre-line">{sinistre.description}</span>
                </Information>
                <Information terme="Montant estimé">
                  <span className="font-mono">{formaterMontant(sinistre.montantEstime)}</span>
                </Information>
              </ListeInformations>
            </Carte>
          </div>
        </div>
      </div>
    </>
  )
}
