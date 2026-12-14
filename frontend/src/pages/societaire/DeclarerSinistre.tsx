import { Carte } from '../../components/Carte'
import { EnTetePage } from '../../components/EnTetePage'

export function DeclarerSinistre() {
  return (
    <>
      <EnTetePage titre="Déclarer un sinistre" description="Trois étapes : contrat, circonstances, confirmation." />
      <Carte>
        <p className="text-sm text-slate-600">Le formulaire en étapes arrive à l'étape 5.</p>
      </Carte>
    </>
  )
}
