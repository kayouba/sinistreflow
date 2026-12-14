import { useEffect, useState } from 'react'
import { CLASSES_CHAMP } from '../../../components/ChampFormulaire'
import { Icone } from '../../../components/Icone'

/** Temps sans frappe au bout duquel la recherche part vers l'API. */
const DELAI_MS = 300

interface ChampRechercheProps {
  /** Recherche actuellement appliquée (lue dans l'URL). */
  valeurAppliquee: string
  onRecherche: (texte: string) => void
}

/**
 * Recherche « au fil de la frappe » sans envoyer une requête par touche (debounce).
 * La saisie est un état local, mis à jour à chaque frappe ; la recherche n'est appliquée
 * qu'après 300 ms sans nouvelle frappe.
 */
export function ChampRecherche({ valeurAppliquee, onRecherche }: ChampRechercheProps) {
  const [saisie, setSaisie] = useState(valeurAppliquee)

  // La recherche appliquée peut changer sans passer par ce champ (bouton « Précédent », « Réinitialiser ») :
  // on aligne alors la saisie. Ajustement pendant l'affichage, comme le recommande la documentation React,
  // plutôt qu'un useEffect qui provoquerait un affichage intermédiaire incohérent.
  const [valeurConnue, setValeurConnue] = useState(valeurAppliquee)
  if (valeurAppliquee !== valeurConnue) {
    setValeurConnue(valeurAppliquee)
    setSaisie(valeurAppliquee)
  }

  useEffect(() => {
    const texte = saisie.trim()
    if (texte === valeurAppliquee) {
      return
    }
    const minuteur = setTimeout(() => onRecherche(texte), DELAI_MS)
    // Nouvelle frappe avant 300 ms : React exécute ce nettoyage, le minuteur précédent est annulé
    return () => clearTimeout(minuteur)
  }, [saisie, valeurAppliquee, onRecherche])

  return (
    <div className="w-full sm:w-72">
      <label htmlFor="recherche" className="mb-1 block text-xs font-medium text-slate-600">
        Rechercher
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
          <Icone nom="recherche" />
        </span>
        <input
          id="recherche"
          type="search"
          value={saisie}
          onChange={(evenement) => setSaisie(evenement.target.value)}
          placeholder="Référence ou sociétaire"
          autoComplete="off"
          className={`${CLASSES_CHAMP} pl-9`}
        />
      </div>
    </div>
  )
}
