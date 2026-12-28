import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { createHandlers } from '../mocks/handlers.ts'

const NO_DELAY = 0
const server = setupServer(...createHandlers(NO_DELAY))

beforeAll(() => server.listen())
afterEach(() => {
  cleanup()
  // New handlers, so bookings from one test don't reach the next.
  server.resetHandlers(...createHandlers(NO_DELAY))
})
afterAll(() => server.close())
