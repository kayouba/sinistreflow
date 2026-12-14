import { Bouton } from '../../../components/Bouton'

interface PaginationProps {
  /** Page affichée, à partir de 1. */
  page: number
  totalPages: number
  onPage: (page: number) => void
}

export function Pagination({ page, totalPages, onPage }: PaginationProps) {
  if (totalPages <= 1) {
    return null
  }
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3">
      <Bouton variante="secondaire" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Précédent
      </Bouton>
      <p className="text-sm text-slate-600">
        Page <span className="tabular-nums">{page}</span> sur <span className="tabular-nums">{totalPages}</span>
      </p>
      <Bouton variante="secondaire" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Suivant
      </Bouton>
    </nav>
  )
}
