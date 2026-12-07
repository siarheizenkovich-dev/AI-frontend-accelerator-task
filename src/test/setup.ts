import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { createHandlers } from '../mocks/handlers'
import { server } from '../mocks/server'

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  cleanup()
  // Fresh in-memory data for every test.
  server.resetHandlers(...createHandlers())
})

afterAll(() => {
  server.close()
})
