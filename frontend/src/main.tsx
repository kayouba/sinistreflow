import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { router } from './router'
import './index.css'

/**
 * Cache des données serveur partagé par toute l'application (TanStack Query).
 * Il joue le rôle que tiendraient en Angular des services injectés gardant les données en mémoire.
 */
const queryClient = new QueryClient()

const racine = document.getElementById('root')
if (!racine) {
  throw new Error("Élément #root introuvable dans index.html")
}

createRoot(racine).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
