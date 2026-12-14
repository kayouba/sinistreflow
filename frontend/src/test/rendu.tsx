import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { NotificationsProvider } from '../notifications/NotificationsProvider'

/**
 * Rend un composant avec ce que l'application lui fournit normalement (cache de requêtes, routeur,
 * notifications). Un QueryClient neuf par test : aucun cache partagé entre deux tests,
 * et pas de nouvelle tentative pour qu'une erreur simulée s'affiche immédiatement.
 */
export function rendre(ui: ReactElement, route = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <NotificationsProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </NotificationsProvider>
    </QueryClientProvider>,
  )
}
