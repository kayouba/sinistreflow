/**
 * Quelques icônes SVG en trait (24 × 24), dessinées en ligne : pas de bibliothèque d'icônes à ajouter.
 * Elles sont décoratives (aria-hidden) : le texte voisin porte toujours le sens.
 */
const TRACES = {
  coche: 'M5 12.5l4.5 4.5L19 7.5',
  retour: 'M19 12H5m6-6l-6 6 6 6',
  haut: 'M12 19V5m-6 6l6-6 6 6',
  bas: 'M12 5v14m6-6l-6 6-6-6',
  copier: 'M9 9h10v10H9zM5 15V5h10',
  recherche: 'M11 18a7 7 0 100-14 7 7 0 000 14zm9 2l-4.35-4.35',
  fermer: 'M6 6l12 12M18 6L6 18',
  alerte: 'M12 8v5m0 3.5v.5M10.3 3.9L2.4 18a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
} as const

export type NomIcone = keyof typeof TRACES

export function Icone({ nom, className = 'h-4 w-4' }: { nom: NomIcone; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={TRACES[nom]} />
    </svg>
  )
}
