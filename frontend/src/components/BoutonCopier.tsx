import { useNotifications } from '../notifications/contexte'
import { Icone } from './Icone'

/** Copie un texte (une référence de dossier) dans le presse-papiers et le confirme par un toast. */
export function BoutonCopier({ texte, libelle }: { texte: string; libelle: string }) {
  const { notifier } = useNotifications()

  async function copier() {
    try {
      await navigator.clipboard.writeText(texte)
      notifier(`Référence ${texte} copiée.`)
    } catch {
      // Le navigateur peut refuser l'accès au presse-papiers (permission, contexte non sécurisé)
      notifier(`Copie impossible : notez la référence ${texte}.`, 'avertissement')
    }
  }

  return (
    <button
      type="button"
      onClick={copier}
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-primaire"
    >
      <Icone nom="copier" className="h-3.5 w-3.5" />
      {libelle}
    </button>
  )
}
