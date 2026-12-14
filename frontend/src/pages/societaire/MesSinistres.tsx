import { Link } from 'react-router'
import { LienBouton } from '../../components/Bouton'
import { EnTetePage } from '../../components/EnTetePage'
import { EtatVide, MessageErreur } from '../../components/EtatsEcran'
import { SqueletteListe } from '../../components/Squelette'
import { StatusBadge } from '../../components/StatusBadge'
import { usePrechargerSinistre, useSinistres } from '../../hooks/useSinistres'
import { useTitrePage } from '../../hooks/useTitrePage'
import { formaterDate, formaterMontant, LIBELLES_TYPE_SINISTRE } from '../../libelles'
import { SOCIETAIRE_COURANT } from '../../roles'

/**
 * Un sociétaire a peu de dossiers : on les charge tous en une page (100 = maximum accepté par l'API),
 * du plus récemment déclaré au plus ancien.
 */
const FILTRES = { titulaire: SOCIETAIRE_COURANT, size: 100, sort: 'dateDeclaration,desc' }

export function MesSinistres() {
  // Pas de ngOnInit ni de subscribe : le hook lance l'appel et fait se réafficher le composant à chaque changement d'état
  const { data, isPending, isError, error, refetch } = useSinistres(FILTRES)
  const precharger = usePrechargerSinistre()
  useTitrePage('Mes sinistres')

  return (
    <>
      <EnTetePage
        titre="Mes sinistres"
        description="Suivez l'avancement de vos déclarations."
        actions={<LienBouton to="/societaire/declarer">Déclarer un sinistre</LienBouton>}
      />

      {isPending && <SqueletteListe libelle="Chargement de vos dossiers…" />}

      {isError && (
        <MessageErreur titre="Impossible d'afficher vos dossiers" message={error.message} onReessayer={() => refetch()} />
      )}

      {data && data.elements.length === 0 && (
        <EtatVide
          titre="Aucun sinistre déclaré"
          message="Vos déclarations apparaîtront ici avec leur état d'avancement."
          action={<LienBouton to="/societaire/declarer">Déclarer un sinistre</LienBouton>}
        />
      )}

      {data && data.elements.length > 0 && (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {data.elements.map((sinistre) => (
            <li key={sinistre.id}>
              <Link
                to={`/societaire/sinistres/${sinistre.id}`}
                onMouseEnter={() => precharger(sinistre.id)}
                onFocus={() => precharger(sinistre.id)}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none sm:grid-cols-[11rem_1fr_8rem_auto]"
              >
                <span className="font-mono text-sm font-medium text-primaire">{sinistre.reference}</span>
                <span className="justify-self-end sm:order-last">
                  <StatusBadge statut={sinistre.statut} />
                </span>
                <span className="text-sm">
                  <span className="font-medium text-slate-900">{LIBELLES_TYPE_SINISTRE[sinistre.type]}</span>
                  <span className="text-slate-500"> · survenu le {formaterDate(sinistre.dateSurvenance)}</span>
                  <span className="block font-mono text-xs text-slate-500">Contrat {sinistre.numeroContrat}</span>
                </span>
                <span className="text-right font-mono text-sm tabular-nums text-slate-700">
                  {formaterMontant(sinistre.montantEstime)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
