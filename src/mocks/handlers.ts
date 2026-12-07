import { delay, http, HttpResponse } from 'msw'
import type { CreateSessionInput, Session } from '../features/sessions/types'
import { initialSessions } from './data'

export function createHandlers(latencyMs = 0) {
  const sessions: Session[] = initialSessions.map((session) => ({ ...session }))
  let nextId = sessions.length + 1

  return [
    http.get('/api/sessions', async () => {
      await delay(latencyMs)
      return HttpResponse.json(sessions)
    }),
    http.post('/api/sessions', async ({ request }) => {
      await delay(latencyMs)
      const input = (await request.json()) as CreateSessionInput
      const session: Session = {
        id: `session-${nextId++}`,
        title: input.title,
        status: 'Planned',
        startsAt: input.startsAt,
      }
      sessions.push(session)
      return HttpResponse.json(session, { status: 201 })
    }),
  ]
}
