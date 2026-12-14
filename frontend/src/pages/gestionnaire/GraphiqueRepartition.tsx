import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { LIBELLES_TYPE_SINISTRE } from '../../libelles'
import type { Dashboard } from '../../types/api'

/** Couleur principale de l'application (--color-primaire dans index.css). Une seule série : une seule couleur. */
const COULEUR_BARRE = '#002fa7'

/**
 * Répartition des sinistres par type : barres horizontales (libellés longs lisibles, comparaison de longueurs).
 * Le tableau masqué visuellement donne les mêmes données aux lecteurs d'écran.
 */
export function GraphiqueRepartition({ repartition }: { repartition: Dashboard['repartitionParType'] }) {
  const donnees = repartition.map((ligne) => ({ libelle: LIBELLES_TYPE_SINISTRE[ligne.type], nombre: ligne.nombre }))

  return (
    <>
      <div aria-hidden="true" className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={donnees} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={8}>
            <CartesianGrid horizontal={false} stroke="#e2e8f0" />
            <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="libelle"
              width={150}
              tick={{ fill: '#334155', fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              formatter={(valeur) => [`${String(valeur)} dossier(s)`, 'Sinistres']}
              contentStyle={{ borderRadius: 6, borderColor: '#e2e8f0', fontSize: 13 }}
            />
            {/* Bout de barre arrondi (4 px) côté valeur, base droite contre l'axe.
                Pas d'animation d'entrée : un outil de gestion affiche ses chiffres immédiatement. */}
            <Bar dataKey="nombre" fill={COULEUR_BARRE} radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false} />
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
