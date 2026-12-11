import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

/** A single polite live region so screen readers hear short status messages. */
const AnnounceContext = createContext<(msg: string) => void>(() => {})

export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('')
  const announce = useCallback((msg: string) => {
    // Clear first so the same sentence is re-announced if repeated.
    setMessage('')
    window.setTimeout(() => setMessage(msg), 50)
  }, [])
  return (
    <AnnounceContext.Provider value={announce}>
      {children}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {message}
      </div>
    </AnnounceContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAnnounce() {
  return useContext(AnnounceContext)
}
