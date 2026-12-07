import type { CreateSessionInput, Session } from './types'

// Node's fetch (used in tests) rejects relative URLs, so build an absolute one.
function sessionsUrl(): string {
  return new URL('/api/sessions', window.location.origin).toString()
}

export async function getSessions(): Promise<Session[]> {
  const response = await fetch(sessionsUrl())
  if (!response.ok) {
    throw new Error(`Failed to load sessions (${response.status})`)
  }
  return (await response.json()) as Session[]
}

export async function createSession(input: CreateSessionInput): Promise<Session> {
  const response = await fetch(sessionsUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    throw new Error(`Failed to create session (${response.status})`)
  }
  return (await response.json()) as Session
}
