import { createContext, useContext } from 'react'

export type TypeNotification = 'succes' | 'avertissement'

export interface ContexteNotifications {
  notifier: (message: string, type?: TypeNotification) => void
}

/**
 * Contexte React : il rend la fonction notifier() accessible à tout composant placé sous le Provider,
 * sans la passer de parent en enfant. Équivalent d'un service Angular injecté à la racine (providedIn: 'root').
 */
export const NotificationsContext = createContext<ContexteNotifications | null>(null)

/** Hook personnalisé : un composant écrit `const { notifier } = useNotifications()`. */
export function useNotifications(): ContexteNotifications {
  const contexte = useContext(NotificationsContext)
  if (!contexte) {
    throw new Error('useNotifications doit être utilisé sous <NotificationsProvider>')
  }
  return contexte
}
