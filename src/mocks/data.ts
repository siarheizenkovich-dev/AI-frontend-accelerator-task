import type { Session } from '../features/sessions/types'

export const initialSessions: Session[] = [
  {
    id: 'session-1',
    title: 'React fundamentals',
    status: 'Planned',
    startsAt: '2030-01-15T09:00:00.000Z',
  },
  {
    id: 'session-2',
    title: 'TypeScript workshop',
    status: 'Completed',
    startsAt: '2024-03-10T13:30:00.000Z',
  },
  {
    id: 'session-3',
    title: 'Testing basics',
    status: 'Cancelled',
    startsAt: '2024-05-22T10:00:00.000Z',
  },
]
