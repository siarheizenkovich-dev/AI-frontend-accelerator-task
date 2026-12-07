import { useCallback, useEffect, useState } from 'react'
import { getSessions } from './sessionsApi'
import type { Session } from './types'

export type SessionsLoadStatus = 'loading' | 'error' | 'success'

export function useSessions() {
  const [status, setStatus] = useState<SessionsLoadStatus>('loading')
  const [sessions, setSessions] = useState<Session[]>([])
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false
    getSessions()
      .then((loaded) => {
        if (ignore) return
        setSessions(loaded)
        setStatus('success')
      })
      .catch(() => {
        if (ignore) return
        setStatus('error')
      })
    return () => {
      ignore = true
    }
  }, [reloadKey])

  const reload = useCallback(() => {
    setStatus('loading')
    setReloadKey((key) => key + 1)
  }, [])

  const addSession = useCallback((session: Session) => {
    setSessions((current) => [...current, session])
  }, [])

  return { status, sessions, reload, addSession }
}
