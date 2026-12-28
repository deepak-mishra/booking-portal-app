import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { BrowserRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { bookingPageSchema } from './api/schemas.ts'
import { request } from './api/client.ts'
import App from './App.tsx'

function openApp(path: string): UserEvent {
  window.history.replaceState(null, '', path)
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter useTransitions={false}>
        <App />
      </BrowserRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

async function fillForm(user: UserEvent, tripId: string, seats: string): Promise<void> {
  await user.selectOptions(await screen.findByLabelText('Trip'), tripId)
  await user.type(screen.getByLabelText('Passenger name'), 'Test Person')
  await user.type(screen.getByLabelText('Email'), 'test@example.com')
  await user.clear(screen.getByLabelText('Seats'))
  await user.type(screen.getByLabelText('Seats'), seats)
}

describe('bookings list', () => {
  it('shows the first page', async () => {
    openApp('/bookings')

    expect(await screen.findByText('Showing 10 of 45')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'BK-1001' })).toBeTruthy()
  })

  it('puts the status filter in the URL and goes back to page 1', async () => {
    const user = openApp('/bookings?page=2')
    await screen.findByText('Page 2 of 5')

    await user.selectOptions(screen.getByLabelText('Status'), 'cancelled')

    expect(window.location.search).toBe('?status=cancelled')
    expect(await screen.findByText('Page 1 of 2')).toBeTruthy()
  })
})

describe('cancel booking', () => {
  it('goes back to the old status when the server fails', async () => {
    const user = openApp('/bookings/BK-1002')
    expect(await screen.findByText('pending')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Cancel booking' }))

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByText('pending')).toBeTruthy()
  })
})

describe('new booking', () => {
  it('shows the 409 and keeps what the user typed', async () => {
    const user = openApp('/bookings/new')
    await fillForm(user, 'trip-3', '2')

    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Only 1 seats left on this trip')
    expect(screen.getByLabelText<HTMLSelectElement>('Trip').value).toBe('trip-3')
    expect(screen.getByLabelText<HTMLInputElement>('Passenger name').value).toBe('Test Person')
    expect(screen.getByLabelText<HTMLInputElement>('Seats').value).toBe('2')
  })

  it('makes one booking on a double click', async () => {
    const user = openApp('/bookings/new')
    await fillForm(user, 'trip-1', '1')

    await user.dblClick(screen.getByRole('button', { name: 'Book' }))

    await waitFor(() => expect(window.location.pathname).toBe('/bookings/BK-1046'))
    const bookings = await request('/bookings', bookingPageSchema)
    expect(bookings.total).toBe(46)
  })
})
