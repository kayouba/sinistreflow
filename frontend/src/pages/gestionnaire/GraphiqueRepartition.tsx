import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { LIBELLES_TYPE_SINISTRE } from '../../libelles'
import type { Dashboard } from '../../types/api'

/** Couleur principale de l'application (--color-primaire dans index.css). Une seule série : une seule couleur. */
const COULEUR_BARRE = '#002fa7'

/**
 * Répartition des sinistres par type, du plus fréquent au moins fréquent.
 * Barres fines, valeur écrite au bout de chaque barre : pas besoin d'axe gradué ni de grille.
 * Le tableau masqué visuellement donne les mêmes données aux lecteurs d'écran.
 */
export function GraphiqueRepartition({ repartition }: { repartition: Dashboard['repartitionParType'] }) {
  const donnees = repartition
    .map((ligne) => ({ libelle: LIBELLES_TYPE_SINISTRE[ligne.type], nombre: ligne.nombre }))
    .sort((a, b) => b.nombre - a.nombre)

  return (
    <>
      <div aria-hidden="true" style={{ height: donnees.length * 36 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={donnees} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="libelle"
              width={170}
              tick={{ fill: '#334155', fontSize: 14 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              formatter={(valeur) => [`${String(valeur)} dossier(s)`, 'Sinistres']}
              contentStyle={{ borderRadius: 4, borderColor: '#e2e8f0', fontSize: 13 }}
            />
            {/* Pas d'animation d'entrée : un outil de gestion affiche ses chiffres immédiatement */}
            <Bar dataKey="nombre" fill={COULEUR_BARRE} barSize={10} radius={[0, 2, 2, 0]} isAnimationActive={false}>
              <LabelList dataKey="nombre" position="right" offset={8} fill="#0f172a" fontSize={14} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table className="sr-only">
        <caption>Nombre de sinistres par type</caption>
        <thead>
          <tr>
            <th scope="col">Type de sinistre</th>
            <th scope="col">Nombre de dossiers</th>
          </tr>
        </thead>
        <tbody>
          {donnees.map((ligne) => (
            <tr key={ligne.libelle}>
              <th scope="row">{ligne.libelle}</th>
              <td>{ligne.nombre}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
