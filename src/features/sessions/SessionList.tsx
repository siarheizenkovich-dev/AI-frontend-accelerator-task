import type { Session } from './types'

interface SessionListProps {
  sessions: Session[]
}

function formatStart(startsAt: string): string {
  return new Date(startsAt).toLocaleString()
}

export function SessionList({ sessions }: SessionListProps) {
  return (
    <ul className="session-list">
      {sessions.map((session) => (
        <li key={session.id} className="session-item">
          <span className="session-title">{session.title}</span>
          <span className="session-status">{session.status}</span>
          <time dateTime={session.startsAt}>{formatStart(session.startsAt)}</time>
        </li>
      ))}
    </ul>
  )
}
