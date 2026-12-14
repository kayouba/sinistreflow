import { Bouton } from '../../../components/Bouton'
import { CLASSES_CHAMP } from '../../../components/ChampFormulaire'
import { LIBELLES_STATUT, LIBELLES_TYPE_SINISTRE } from '../../../libelles'
import { STATUTS_SINISTRE, TYPES_SINISTRE } from '../../../types/api'
import { ChampRecherche } from './ChampRecherche'
import type { FiltresListe } from './filtresUrl'

interface BarreFiltresProps {
  filtres: FiltresListe
  /** Reçoit les filtres modifiés ; le parent revient alors à la page 1. */
  onChange: (modification: Partial<FiltresListe>) => void
  onReinitialiser: () => void
}

/** Filtres sur une seule ligne au-dessus du tableau. Chaque changement s'applique immédiatement. */
export function BarreFiltres({ filtres, onChange, onReinitialiser }: BarreFiltresProps) {
  const filtreActif =
    filtres.statut !== undefined ||
    filtres.type !== undefined ||
    filtres.tardive !== undefined ||
    filtres.recherche !== undefined

  return (
    <div className="mb-4 flex flex-wrap items-end gap-3">
      <ChampRecherche
        valeurAppliquee={filtres.recherche ?? ''}
        onRecherche={(texte) => onChange({ recherche: texte === '' ? undefined : texte })}
      />

      <div>
        <label htmlFor="filtre-statut" className="mb-1 block text-xs font-medium text-slate-600">
          Statut
        </label>
        <select
          id="filtre-statut"
          value={filtres.statut ?? ''}
          onChange={(e) => onChange({ statut: STATUTS_SINISTRE.find((s) => s === e.target.value) })}
          className={CLASSES_CHAMP}
        >
          <option value="">Tous les statuts</option>
          {STATUTS_SINISTRE.map((statut) => (
            <option key={statut} value={statut}>
              {LIBELLES_STATUT[statut]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filtre-type" className="mb-1 block text-xs font-medium text-slate-600">
          Type de sinistre
        </label>
        <select
          id="filtre-type"
          value={filtres.type ?? ''}
          onChange={(e) => onChange({ type: TYPES_SINISTRE.find((t) => t === e.target.value) })}
          className={CLASSES_CHAMP}
        >
          <option value="">Tous les types</option>
          {TYPES_SINISTRE.map((type) => (
            <option key={type} value={type}>
              {LIBELLES_TYPE_SINISTRE[type]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filtre-tardive" className="mb-1 block text-xs font-medium text-slate-600">
          Délai de déclaration
        </label>
        <select
          id="filtre-tardive"
          value={filtres.tardive === undefined ? '' : String(filtres.tardive)}
          onChange={(e) => onChange({ tardive: e.target.value === '' ? undefined : e.target.value === 'true' })}
          className={CLASSES_CHAMP}
        >
          <option value="">Toutes les déclarations</option>
          <option value="true">Tardives uniquement</option>
          <option value="false">Dans les délais</option>
        </select>
      </div>

      {filtreActif && (
        <Bouton variante="secondaire" onClick={onReinitialiser}>
          Réinitialiser les filtres
        </Bouton>
      )}
    </div>
  )
}
