import { Link } from 'react-router'
import { Carte } from '../../components/Carte'
import { EnTetePage } from '../../components/EnTetePage'
import { MessageErreur } from '../../components/EtatsEcran'
import { KpiCard } from '../../components/KpiCard'
import { SqueletteIndicateurs } from '../../components/Squelette'
import { useDashboard } from '../../hooks/useDashboard'
import { useTitrePage } from '../../hooks/useTitrePage'
import { GraphiqueRepartition } from './GraphiqueRepartition'

const formatDecimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

/** Les indicateurs sans décision possible (aucun dossier décidé) s'affichent « - » plutôt que 0. */
function afficher(valeur: number | null, unite: string): string {
  return valeur === null ? '-' : `${formatDecimal.format(valeur)}${unite}`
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
        <Carte>
          <p className="text-sm text-slate-600">Aucun sinistre déclaré pour le moment : les indicateurs s'afficheront dès la première déclaration.</p>
        </Carte>
      )}

      {data && data.dossiersTotal > 0 && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              libelle="Dossiers en cours"
              valeur={String(data.dossiersEnCours)}
              detail={`sur ${data.dossiersTotal} dossiers au total`}
            />
            <KpiCard
              libelle="Déclarations tardives en cours"
              valeur={String(data.declarationsTardivesEnCours)}
              detail="Déclarées au-delà du délai contractuel"
              action={
                <Link to="/gestionnaire/dossiers?tardive=true" className="text-sm font-medium text-primaire hover:underline">
                  Voir toutes les déclarations tardives
                </Link>
              }
            />
            <KpiCard
              libelle="Délai moyen de traitement"
              valeur={afficher(data.delaiMoyenTraitementJours, ' j')}
              detail="De la déclaration à la décision (acceptation ou refus)"
            />
            <KpiCard
              libelle="Taux d'acceptation"
              valeur={afficher(data.tauxAcceptation, ' %')}
              detail="Part des décisions qui sont des acceptations"
            />
          </div>

          <Carte titre="Répartition des sinistres par type">
            <GraphiqueRepartition repartition={data.repartitionParType} />
          </Carte>
        </div>
      )}
    </>
  )
}
