import { useParams } from 'react-router'
import { Carte } from '../../components/Carte'
import { EnTetePage } from '../../components/EnTetePage'

export function SuiviSinistre() {
  // Équivalent de ActivatedRoute.snapshot.paramMap.get('id') en Angular
  const { id } = useParams()

  return (
    <>
      <EnTetePage titre="Suivi du sinistre" description={`Dossier n° ${id}`} />
      <Carte>
        <p className="text-sm text-slate-600">Le statut et la frise chronologique arrivent à l'étape 6.</p>
      </Carte>
    </>
  )
}
