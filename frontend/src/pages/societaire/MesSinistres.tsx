import { Link } from 'react-router'
import { Carte } from '../../components/Carte'
import { EnTetePage } from '../../components/EnTetePage'

export function MesSinistres() {
  return (
    <>
      <EnTetePage
        titre="Mes sinistres"
        description="Suivez l'avancement de vos déclarations."
        actions={
          <Link
            to="/societaire/declarer"
            className="rounded-md bg-primaire px-4 py-2 text-sm font-medium text-white hover:bg-primaire-fonce"
          >
            Déclarer un sinistre
          </Link>
        }
      />
      <Carte>
        <p className="text-sm text-slate-600">La liste des dossiers arrive à l'étape 5.</p>
        <Link to="/societaire/sinistres/1" className="mt-2 inline-block text-sm font-medium text-primaire hover:underline">
          Exemple : suivi du dossier 1
        </Link>
      </Carte>
    </>
  )
}
