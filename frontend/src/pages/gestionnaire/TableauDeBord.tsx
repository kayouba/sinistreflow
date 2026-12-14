import { Link } from 'react-router'
import { EnTetePage } from '../../components/EnTetePage'
import { EtatVide, MessageErreur } from '../../components/EtatsEcran'
import { Section } from '../../components/Section'
import { SqueletteIndicateurs } from '../../components/Squelette'
import { useDashboard } from '../../hooks/useDashboard'
import { useTitrePage } from '../../hooks/useTitrePage'
import { BandeauIndicateurs } from './BandeauIndicateurs'
import { GraphiqueRepartition } from './GraphiqueRepartition'

const formatDecimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

/** Sans décision rendue, délai et taux n'ont pas de sens : on affiche « - » plutôt qu'un 0 trompeur. */
function formater(valeur: number | null): string {
  return valeur === null ? '-' : formatDecimal.format(valeur)
}

export function TableauDeBord() {
  const { data, isPending, isError, error, refetch } = useDashboard()
  useTitrePage('Tableau de bord')

  return (
    <>
      <EnTetePage titre="Tableau de bord" description="Activité sinistres, tous contrats confondus." />

      {isPending && <SqueletteIndicateurs libelle="Calcul des indicateurs…" />}

      {isError && <MessageErreur titre="Indicateurs indisponibles" message={error.message} onReessayer={() => refetch()} />}

      {data && data.dossiersTotal === 0 && (
        <EtatVide titre="Aucun sinistre déclaré" message="Les indicateurs s'afficheront dès la première déclaration." />
      )}

      {data && data.dossiersTotal > 0 && (
        <div className="space-y-12">
          <BandeauIndicateurs
            indicateurs={[
              {
                libelle: 'Dossiers en cours',
                valeur: String(data.dossiersEnCours),
                detail: `sur ${data.dossiersTotal} au total`,
              },
              {
                libelle: 'Déclarations tardives en cours',
                valeur: String(data.declarationsTardivesEnCours),
                detail: (
                  <Link to="/gestionnaire/dossiers?tardive=true" className="font-medium text-primaire hover:underline">
                    Voir toutes les déclarations tardives
                  </Link>
                ),
              },
              {
                libelle: 'Délai moyen de décision',
                valeur: formater(data.delaiMoyenTraitementJours),
                unite: data.delaiMoyenTraitementJours === null ? undefined : 'jours',
                detail: 'de la déclaration à l’acceptation ou au refus',
              },
              {
                libelle: "Taux d'acceptation",
                valeur: formater(data.tauxAcceptation),
                unite: data.tauxAcceptation === null ? undefined : '%',
                detail: `${data.nombreAcceptations} acceptés sur ${data.nombreDecisions} décisions`,
              },
            ]}
          />

          <Section titre="Sinistres par type">
            <GraphiqueRepartition repartition={data.repartitionParType} />
          </Section>
        </div>
      )}
    </>
  )
}
