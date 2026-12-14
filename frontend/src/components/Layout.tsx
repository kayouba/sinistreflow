import { Suspense } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { ESPACES, roleDepuisChemin } from '../roles'
import { SelecteurRole } from './SelecteurRole'
import { SqueletteIndicateurs } from './Squelette'

/**
 * Cadre commun à toutes les pages : en-tête, navigation de l'espace actif, puis la page courante.
 * <Outlet /> est l'équivalent du <router-outlet> d'Angular : la route enfant active s'y affiche.
 */
export function Layout() {
  const location = useLocation()
  const espace = ESPACES[roleDepuisChemin(location.pathname)]

  return (
    <div className="min-h-screen">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:shadow"
      >
        Aller au contenu
      </a>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-md bg-primaire text-sm font-bold text-white"
            >
              SF
            </span>
            <div className="leading-tight">
              <p className="font-semibold text-slate-900">SinistreFlow</p>
              <p className="text-xs text-slate-500">Gestion des sinistres</p>
            </div>
          </div>

          <nav aria-label={`Navigation de l'espace ${espace.libelle}`} className="order-last w-full sm:order-none sm:w-auto">
            <ul className="flex gap-1">
              {espace.liens.map((lien) => (
                <li key={lien.chemin}>
                  <NavLink
                    to={lien.chemin}
                    className={({ isActive }) =>
                      `block rounded-md px-3 py-2 text-sm font-medium ${
                        isActive ? 'bg-primaire-clair text-primaire' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    {lien.libelle}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto">
            <SelecteurRole />
          </div>
        </div>
      </header>

      <main id="contenu" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Pendant le téléchargement d'un écran chargé à la demande (lazy), React affiche ce squelette */}
        <Suspense fallback={<SqueletteIndicateurs libelle="Chargement de l'écran…" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
