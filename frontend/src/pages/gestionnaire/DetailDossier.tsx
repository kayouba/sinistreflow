import { useParams } from 'react-router'
import { Carte } from '../../components/Carte'
import { EnTetePage } from '../../components/EnTetePage'

export function DetailDossier() {
  const { id } = useParams()

  return (
    <>
      <EnTetePage titre="Instruction du dossier" description={`Dossier n° ${id}`} />
      <Carte>
        <p className="text-sm text-slate-600">Les informations, l'historique et les actions arrivent à l'étape 6.</p>
      </Carte>
    </>
  )
}
