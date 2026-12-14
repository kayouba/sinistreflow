import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icone } from '../components/Icone'
import { NotificationsContext, type TypeNotification } from './contexte'

interface Notification {
  id: number
  message: string
  type: TypeNotification
}

const DUREE_AFFICHAGE_MS = 5000

/** Un toast se retire seul après quelques secondes ; le minuteur est annulé si le toast disparaît avant. */
function Toast({ notification, onFermer }: { notification: Notification; onFermer: (id: number) => void }) {
  useEffect(() => {
    const minuteur = setTimeout(() => onFermer(notification.id), DUREE_AFFICHAGE_MS)
    return () => clearTimeout(minuteur) // nettoyage : équivalent de ngOnDestroy pour cet effet
  }, [notification.id, onFermer])

  return (
    <li className="pointer-events-auto flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-lg">
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
          notification.type === 'succes' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
        }`}
      >
        <Icone nom={notification.type === 'succes' ? 'coche' : 'alerte'} className="h-3.5 w-3.5" />
      </span>
      <p className="flex-1 text-sm text-slate-900">{notification.message}</p>
      <button
        type="button"
        onClick={() => onFermer(notification.id)}
        className="rounded text-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-primaire"
      >
        <Icone nom="fermer" />
        <span className="sr-only">Fermer la notification</span>
      </button>
    </li>
  )
}

/**
 * Fournit notifier() à toute l'application et affiche les toasts.
 * createPortal les rend directement dans <body>, hors de la page courante :
 * ils restent au-dessus de tout et ne sont pas coupés par un conteneur en overflow.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  // useRef : une valeur conservée entre les affichages, dont la modification ne provoque pas de nouvel affichage
  const prochainId = useRef(1)

  // useCallback : la fonction garde la même identité d'un affichage à l'autre.
  // Sans cela, l'effet de chaque Toast (qui dépend de onFermer) relancerait son minuteur à chaque affichage.
  const fermer = useCallback((id: number) => {
    setNotifications((actuelles) => actuelles.filter((n) => n.id !== id))
  }, [])

  const notifier = useCallback((message: string, type: TypeNotification = 'succes') => {
    const id = prochainId.current++
    setNotifications((actuelles) => [...actuelles, { id, message, type }])
  }, [])

  // useMemo : la valeur du contexte ne change pas, donc les composants abonnés ne se réaffichent pas pour rien
  const valeur = useMemo(() => ({ notifier }), [notifier])

  return (
    <NotificationsContext.Provider value={valeur}>
      {children}
      {createPortal(
        // aria-live : les lecteurs d'écran lisent chaque nouveau message sans déplacer le focus
        <ol
          aria-live="polite"
          className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2"
        >
          {notifications.map((notification) => (
            <Toast key={notification.id} notification={notification} onFermer={fermer} />
          ))}
        </ol>,
        document.body,
      )}
    </NotificationsContext.Provider>
  )
}
