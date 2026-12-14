import { Link } from 'react-router'
import { Carte } from '../../components/Carte'
import { EnTetePage } from '../../components/EnTetePage'

export function ListeDossiers() {
  return (
    <>
      <EnTetePage titre="Dossiers" description="Tous les sinistres déclarés, à instruire." />
      <Carte>
        <p className="text-sm text-slate-600">Le tableau filtrable arrive à l'étape 7.</p>
        <Link to="/gestionnaire/dossiers/1" className="mt-2 inline-block text-sm font-medium text-primaire hover:underline">
          Exemple : instruire le dossier 1
        </Link>
      </Carte>
    </>
  )
}
