import { Link } from 'react-router'
import { Section } from '../components/Section'
import { EnTetePage } from '../components/EnTetePage'
import { useTitrePage } from '../hooks/useTitrePage'

export function PageIntrouvable() {
  useTitrePage('Page introuvable')
  return (
    <>
      <EnTetePage titre="Page introuvable" />
      <Section>
        <p className="text-sm text-slate-600">L'adresse demandée ne correspond à aucun écran.</p>
        <Link to="/" className="mt-2 inline-block text-sm font-medium text-primaire hover:underline">
          Revenir à l'accueil
        </Link>
      </Section>
    </>
  )
}
