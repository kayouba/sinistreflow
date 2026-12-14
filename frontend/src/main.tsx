import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { NotificationsProvider } from './notifications/NotificationsProvider'
import { queryClient } from './queryClient'
import { router } from './router'
import './index.css'

const racine = document.getElementById('root')
if (!racine) {
  throw new Error("Élément #root introuvable dans index.html")
}

createRoot(racine).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <NotificationsProvider>
        <RouterProvider router={router} />
      </NotificationsProvider>
    </QueryClientProvider>
  </StrictMode>,
)
