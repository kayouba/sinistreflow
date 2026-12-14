/**
 * Les deux espaces de l'application. Sans authentification (voir docs/DECISIONS.md, D2),
 * le rôle actif se déduit simplement de l'URL : /societaire/... ou /gestionnaire/...
 */

/** Le sociétaire « connecté » dans la démonstration. */
export const SOCIETAIRE_COURANT = 'Marie Durand'

export type Role = 'societaire' | 'gestionnaire'

export interface LienNavigation {
  libelle: string
  chemin: string
}

export interface EspaceRole {
  role: Role
  libelle: string
  accueil: string
  liens: LienNavigation[]
}

export const ESPACES: Record<Role, EspaceRole> = {
  societaire: {
    role: 'societaire',
    libelle: `Sociétaire (${SOCIETAIRE_COURANT})`,
    accueil: '/societaire/sinistres',
    liens: [
      { libelle: 'Mes sinistres', chemin: '/societaire/sinistres' },
      { libelle: 'Déclarer un sinistre', chemin: '/societaire/declarer' },
    ],
  },
  gestionnaire: {
    role: 'gestionnaire',
    libelle: 'Gestionnaire',
    accueil: '/gestionnaire/tableau-de-bord',
    liens: [
      { libelle: 'Tableau de bord', chemin: '/gestionnaire/tableau-de-bord' },
      { libelle: 'Dossiers', chemin: '/gestionnaire/dossiers' },
    ],
  },
}

export function roleDepuisChemin(chemin: string): Role {
  return chemin.startsWith('/gestionnaire') ? 'gestionnaire' : 'societaire'
}
