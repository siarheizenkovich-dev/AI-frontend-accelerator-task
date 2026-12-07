import { useState } from 'react'
import { CreateSessionForm } from './CreateSessionForm'
import { SessionFilter } from './SessionFilter'
import type { SessionFilterValue } from './SessionFilter'
import { SessionList } from './SessionList'
import type { Session } from './types'
import { useSessions } from './useSessions'

export function SessionsPage() {
  const { status, sessions, reload, addSession } = useSessions()
  const [filter, setFilter] = useState<SessionFilterValue>('All')
  const [isFormOpen, setIsFormOpen] = useState(false)

  const visibleSessions =
    filter === 'All' ? sessions : sessions.filter((session) => session.status === filter)

  function handleCreated(session: Session) {
    addSession(session)
    setIsFormOpen(false)
  }

  return (
    <main className="sessions-page">
      <h1>Training sessions</h1>
      {status === 'loading' ? <p>Loading sessions…</p> : null}
      {status === 'error' ? (
        <div role="alert">
          <p>Could not load sessions.</p>
          <button type="button" onClick={reload}>
            Retry
          </button>
        </div>
      ) : null}
      {status === 'success' ? (
        <>
          {isFormOpen ? (
            <CreateSessionForm onCreated={handleCreated} />
          ) : (
            <button type="button" onClick={() => setIsFormOpen(true)}>
              Create session
            </button>
          )}
          <SessionFilter value={filter} onChange={setFilter} />
          <SessionList sessions={visibleSessions} />
        </>
      ) : null}
    </main>
  )
}
