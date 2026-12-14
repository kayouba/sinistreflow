import { createBrowserRouter, Navigate } from 'react-router'
import { Layout } from './components/Layout'
import { PageIntrouvable } from './pages/PageIntrouvable'
import { DetailDossier } from './pages/gestionnaire/DetailDossier'
import { ListeDossiers } from './pages/gestionnaire/ListeDossiers'
import { TableauDeBord } from './pages/gestionnaire/TableauDeBord'
import { DeclarerSinistre } from './pages/societaire/DeclarerSinistre'
import { MesSinistres } from './pages/societaire/MesSinistres'
import { SuiviSinistre } from './pages/societaire/SuiviSinistre'

/**
 * Table des routes, proche du tableau Routes d'Angular : chaque chemin est associé à un composant.
 * Toutes les pages sont enfants de Layout, qui les affiche dans son <Outlet />.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/societaire/sinistres" replace /> },

      { path: 'societaire', element: <Navigate to="/societaire/sinistres" replace /> },
      { path: 'societaire/sinistres', element: <MesSinistres /> },
      { path: 'societaire/sinistres/:id', element: <SuiviSinistre /> },
      { path: 'societaire/declarer', element: <DeclarerSinistre /> },

      { path: 'gestionnaire', element: <Navigate to="/gestionnaire/tableau-de-bord" replace /> },
      { path: 'gestionnaire/tableau-de-bord', element: <TableauDeBord /> },
      { path: 'gestionnaire/dossiers', element: <ListeDossiers /> },
      { path: 'gestionnaire/dossiers/:id', element: <DetailDossier /> },

      { path: '*', element: <PageIntrouvable /> },
    ],
  },
])
