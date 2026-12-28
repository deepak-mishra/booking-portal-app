import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { RequestError } from './api/client.ts'
import App from './App.tsx'
import './index.css'

if (import.meta.env.DEV) {
  const { network } = await import('virtual:msw')
  const { createHandlers } = await import('./mocks/handlers.ts')

  network.configure({ handlers: createHandlers() })
  await network.enable()
}

const ONE_MINUTE_MS = 60_000
const MAX_RETRIES = 1

const bookingClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: ONE_MINUTE_MS,
      // Asking again won't fix a 4xx.
      retry: (failureCount, error) =>
        failureCount < MAX_RETRIES && !(error instanceof RequestError && error.status < 500),
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={bookingClient}>
      {/* With transitions on, fast typing in the search box loses letters. */}
      <BrowserRouter useTransitions={false}>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
