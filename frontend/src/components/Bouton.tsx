import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router'

type Variante = 'primaire' | 'secondaire' | 'danger'

const CLASSES: Record<Variante, string> = {
  primaire:
    'bg-primaire text-white hover:bg-primaire-fonce disabled:bg-slate-400',
  secondaire:
    'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:text-slate-400',
  danger:
    'border border-red-300 bg-white text-red-800 hover:bg-red-50 disabled:text-slate-400',
}

const BASE =
  'inline-flex items-center justify-center rounded px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaire disabled:cursor-not-allowed'

/** Bouton aux couleurs de l'application. Accepte tous les attributs d'un <button> HTML. */
export function Bouton({ variante = 'primaire', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  return <button type="button" className={`${BASE} ${CLASSES[variante]} ${className}`} {...props} />
}

/** Lien qui a l'apparence d'un bouton (navigation interne). */
export function LienBouton({ variante = 'primaire', className = '', ...props }: LinkProps & { variante?: Variante }) {
  return <Link className={`${BASE} ${CLASSES[variante]} ${className}`} {...props} />
}
