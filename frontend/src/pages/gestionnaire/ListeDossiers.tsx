import { Link, useSearchParams } from 'react-router'
import { Bouton } from '../../components/Bouton'
import { EnTetePage } from '../../components/EnTetePage'
import { EtatVide, MessageErreur } from '../../components/EtatsEcran'
import { SqueletteListe } from '../../components/Squelette'
import { Icone } from '../../components/Icone'
import { StatusBadge } from '../../components/StatusBadge'
import { usePrechargerSinistre, useSinistres } from '../../hooks/useSinistres'
import { useTitrePage } from '../../hooks/useTitrePage'
import { formaterDate, formaterMontant, LIBELLES_TYPE_SINISTRE } from '../../libelles'
import { BarreFiltres } from './dossiers/BarreFiltres'
import { ecrireFiltres, lireFiltres, versFiltresApi, type FiltresListe } from './dossiers/filtresUrl'
import { Pagination } from './dossiers/Pagination'

const ENTETE = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600'
const CELLULE = 'px-4 py-3 text-sm'

export function ListeDossiers() {
  // Équivalent de ActivatedRoute.queryParamMap + router.navigate([], { queryParams }) en Angular
  const [parametres, setParametres] = useSearchParams()
  const filtres = lireFiltres(parametres)
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useSinistres(versFiltresApi(filtres))
  const precharger = usePrechargerSinistre()
  useTitrePage('Dossiers')

  function appliquer(nouveauxFiltres: FiltresListe) {
    setParametres(ecrireFiltres(nouveauxFiltres))
  }

  // Changer un filtre ou le tri ramène à la première page
  function modifierFiltres(modification: Partial<FiltresListe>) {
    appliquer({ ...filtres, ...modification, page: 1 })
  }

  const libelleTri = filtres.tri === 'desc' ? 'plus récentes en premier' : 'plus anciennes en premier'

  return (
    <>
      <EnTetePage titre="Dossiers" description="Tous les sinistres déclarés, à instruire." />

      <BarreFiltres
        filtres={filtres}
        onChange={modifierFiltres}
        onReinitialiser={() => appliquer({ page: 1, tri: filtres.tri })}
      />

      {isPending && <SqueletteListe lignes={10} libelle="Chargement des dossiers…" />}

      {isError && <MessageErreur titre="Impossible d'afficher les dossiers" message={error.message} onReessayer={() => refetch()} />}

      {data && data.totalElements === 0 && (
        <EtatVide titre="Aucun dossier" message="Aucun sinistre ne correspond à ces filtres." />
      )}

      {data && data.totalElements > 0 && data.elements.length === 0 && (
        <EtatVide
          titre="Cette page n'existe pas"
          message={`Il y a ${data.totalPages} page(s) de résultats.`}
          action={
            <Bouton variante="secondaire" onClick={() => appliquer({ ...filtres, page: 1 })}>
              Revenir à la première page
            </Bouton>
          }
        />
      )}

      {data && data.elements.length > 0 && (
        <>
          <p className="mb-2 text-sm text-slate-600" aria-live="polite">
            {data.totalElements} dossier{data.totalElements > 1 ? 's' : ''}
          </p>
          {/* Opacité réduite pendant le chargement d'une autre page : l'ancien résultat reste lisible */}
          <div
            className={`overflow-x-auto rounded-lg border border-slate-200 bg-white transition-opacity ${
              isPlaceholderData ? 'opacity-60' : ''
            }`}
          >
            <table className="min-w-full divide-y divide-slate-200">
              <caption className="sr-only">Liste des dossiers de sinistre, triée par date de déclaration ({libelleTri})</caption>
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className={ENTETE}>Référence</th>
                  <th scope="col" className={ENTETE}>Sociétaire</th>
                  <th scope="col" className={ENTETE}>Type</th>
                  <th scope="col" className={ENTETE}>Survenance</th>
                  <th scope="col" className={ENTETE} aria-sort={filtres.tri === 'desc' ? 'descending' : 'ascending'}>
                    <button
                      type="button"
                      onClick={() => modifierFiltres({ tri: filtres.tri === 'desc' ? 'asc' : 'desc' })}
                      className="inline-flex items-center gap-1 font-semibold uppercase tracking-wide hover:text-slate-900"
                    >
                      Déclaration
                      <Icone nom={filtres.tri === 'desc' ? 'bas' : 'haut'} className="h-3.5 w-3.5" />
                      <span className="sr-only">, trier par {filtres.tri === 'desc' ? 'plus anciennes' : 'plus récentes'} en premier</span>
                    </button>
                  </th>
                  <th scope="col" className={`${ENTETE} text-right`}>Montant estimé</th>
                  <th scope="col" className={ENTETE}>Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.elements.map((sinistre) => (
                  <tr key={sinistre.id} className="hover:bg-slate-50">
                    <td className={`${CELLULE} whitespace-nowrap`}>
                      <Link
                        to={`/gestionnaire/dossiers/${sinistre.id}`}
                        onMouseEnter={() => precharger(sinistre.id)}
                        onFocus={() => precharger(sinistre.id)}
                        className="font-mono font-medium text-primaire hover:underline"
                      >
                        {sinistre.reference}
                      </Link>
                    </td>
                    <td className={`${CELLULE} whitespace-nowrap`}>{sinistre.titulaire}</td>
                    <td className={`${CELLULE} whitespace-nowrap`}>{LIBELLES_TYPE_SINISTRE[sinistre.type]}</td>
                    <td className={`${CELLULE} font-mono text-slate-700`}>{formaterDate(sinistre.dateSurvenance)}</td>
                    <td className={`${CELLULE} whitespace-nowrap font-mono text-slate-700`}>
                      {formaterDate(sinistre.dateDeclaration)}
                      {sinistre.declarationTardive && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-sans text-xs font-medium text-amber-900">
                          Tardive
                        </span>
                      )}
                    </td>
                    <td className={`${CELLULE} whitespace-nowrap text-right font-mono tabular-nums`}>
                      {formaterMontant(sinistre.montantEstime)}
                    </td>
                    <td className={CELLULE}>
                      <StatusBadge statut={sinistre.statut} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={filtres.page} totalPages={data.totalPages} onPage={(page) => appliquer({ ...filtres, page })} />
        </>
      )}
    </>
  )
}
