import { LienBouton } from './Bouton'
import { EtatVide } from './EtatsEcran'

/** Affiché pour un identifiant invalide dans l'URL ou un dossier inexistant (404 de l'API). */
export function DossierIntrouvable({ lienRetour, libelleRetour }: { lienRetour: string; libelleRetour: string }) {
  return (
    <EtatVide
      titre="Dossier introuvable"
      message="Ce dossier n'existe pas ou l'adresse est incorrecte."
      action={
        <LienBouton to={lienRetour} variante="secondaire">
          {libelleRetour}
        </LienBouton>
      }
    />
  )
}
