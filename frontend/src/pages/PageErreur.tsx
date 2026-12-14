import { isRouteErrorResponse, useRouteError } from 'react-router'
import { LienBouton } from '../components/Bouton'
import { Icone } from '../components/Icone'

/**
 * Error boundary des pages : si un composant plante pendant son affichage (ou si le code d'un écran
 * chargé à la demande ne peut pas être téléchargé), React Router affiche cette page à la place,
 * dans le Layout : l'en-tête reste utilisable. Sans elle, toute l'application deviendrait blanche.
 */
export function PageErreur() {
  const erreur = useRouteError()
  const detail = isRouteErrorResponse(erreur)
    ? `${erreur.status} ${erreur.statusText}`
    : erreur instanceof Error
      ? erreur.message
      : null

  return (
    <div role="alert" className="mx-auto max-w-xl rounded-lg border border-red-200 bg-white p-8">
      <div className="flex items-center gap-3 text-red-800">
        <Icone nom="alerte" className="h-6 w-6" />
        <h1 className="text-lg font-semibold">Cet écran n'a pas pu s'afficher</h1>
      </div>
      <p className="mt-3 text-sm text-slate-700">
        Une erreur inattendue s'est produite. Rechargez la page ; si le problème persiste, signalez-le au support.
      </p>
      {detail && <p className="mt-3 rounded bg-slate-50 p-3 font-mono text-xs text-slate-600">{detail}</p>}
      <div className="mt-6 flex gap-3">
        <LienBouton to="/" reloadDocument>
          Recharger l'application
        </LienBouton>
      </div>
    </div>
  )
}
