import { Carte } from '../../components/Carte'
import { EnTetePage } from '../../components/EnTetePage'

export function TableauDeBord() {
  return (
    <>
      <EnTetePage titre="Tableau de bord" description="Indicateurs de l'activité sinistres." />
      <Carte>
        <p className="text-sm text-slate-600">Les indicateurs et le graphique arrivent à l'étape 7.</p>
      </Carte>
    </>
  )
}
