import { useLocation, useNavigate } from 'react-router'
import { ESPACES, roleDepuisChemin, type Role } from '../roles'

/**
 * Bascule entre l'espace sociétaire et l'espace gestionnaire.
 * Le rôle affiché est lu dans l'URL ; changer de rôle, c'est naviguer vers l'accueil de l'autre espace.
 */
export function SelecteurRole() {
  const location = useLocation()
  const navigate = useNavigate()
  const roleActif = roleDepuisChemin(location.pathname)

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="selecteur-role" className="text-sm text-slate-600">
        Espace
      </label>
      <select
        id="selecteur-role"
        value={roleActif}
        onChange={(evenement) => navigate(ESPACES[evenement.target.value as Role].accueil)}
        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-medium text-slate-900 focus:border-primaire focus:outline-none focus:ring-2 focus:ring-primaire/30"
      >
        {Object.values(ESPACES).map((espace) => (
          <option key={espace.role} value={espace.role}>
            {espace.libelle}
          </option>
        ))}
      </select>
    </div>
  )
}
