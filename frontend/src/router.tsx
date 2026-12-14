import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'
import { Layout } from './components/Layout'
import { PageErreur } from './pages/PageErreur'
import { PageIntrouvable } from './pages/PageIntrouvable'
import { DetailDossier } from './pages/gestionnaire/DetailDossier'
import { ListeDossiers } from './pages/gestionnaire/ListeDossiers'
import { DeclarerSinistre } from './pages/societaire/DeclarerSinistre'
import { MesSinistres } from './pages/societaire/MesSinistres'
import { SuiviSinistre } from './pages/societaire/SuiviSinistre'

/**
 * Chargement à la demande : le tableau de bord embarque Recharts, la plus grosse bibliothèque de l'application.
 * Vite en fait un fichier JavaScript séparé, téléchargé seulement à la première visite de l'écran ;
 * un sociétaire ne le télécharge jamais. lazy() attend un export par défaut, d'où le .then().
 * L'affichage d'attente est le <Suspense> du Layout.
 */
const TableauDeBord = lazy(() =>
  import('./pages/gestionnaire/TableauDeBord').then((module) => ({ default: module.TableauDeBord })),
)

/**
 * Table des routes, proche du tableau Routes d'Angular : chaque chemin est associé à un composant.
 * Toutes les pages sont enfants de Layout, qui les affiche dans son <Outlet />.
 * La route intermédiaire sans chemin porte l'errorElement : une erreur dans une page s'affiche
 * dans le Layout, en gardant l'en-tête et la navigation.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        errorElement: <PageErreur />,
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
    ],
  },
])
