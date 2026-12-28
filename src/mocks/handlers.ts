import type { DefaultBodyType, PathParams } from 'msw'
import { http, HttpResponse, type HttpHandler } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { z } from 'zod'
import {
  bookingStatusSchema,
  newBookingSchema,
  type ApiError,
  type Booking,
  type BookingPage,
  type Trip,
} from '../api/schemas.ts'
import { FIRST_BOOKING_NUMBER, seedBookings, seedTrips } from './data.ts'

const PAGE_SIZE = 10
const RESPONSE_DELAY_MS = 400
const SLOW_RESPONSE_DELAY_MS = 3000

// Type these into the search box to see the slow and failed states.
const SLOW_SEARCH = 'slow'
const FAILING_SEARCH = 'error'
// Cancelling this booking always fails, so the optimistic rollback can be seen.
const FAILING_CANCEL_ID = 'BK-1002'

const listQuerySchema = z.object({
  search: z.string().trim().toLowerCase().default(''),
  status: bookingStatusSchema.optional(),
  page: z.coerce.number().int().positive().default(1),
})

type BookingParams = { id: string }

function errorResponse(status: number, error: ApiError): HttpResponse<ApiError> {
  return HttpResponse.json(error, { status })
}

function validationError(error: z.ZodError): HttpResponse<ApiError> {
  const fieldErrors = Object.fromEntries(
    error.issues.map((issue) => [issue.path.join('.'), issue.message]),
  )
  return errorResponse(400, {
    code: 'invalid_request',
    message: 'Some fields are not valid',
    fieldErrors,
  })
}

function bookingNotFound(): HttpResponse<ApiError> {
  return errorResponse(404, { code: 'not_found', message: 'Booking not found' })
}

function serverError(): HttpResponse<ApiError> {
  return errorResponse(500, { code: 'server_error', message: 'Something went wrong' })
}

function matchesSearch(booking: Booking, search: string): boolean {
  return [booking.id, booking.passenger.name, booking.passenger.email].some((value) =>
    value.toLowerCase().includes(search),
  )
}

// Each call starts from the seed data, so tests don't share bookings.
export function createHandlers(responseDelayMs = RESPONSE_DELAY_MS): HttpHandler[] {
  let bookings: Booking[] = seedBookings
  let trips: Trip[] = seedTrips
  const bookingIdByRequestKey = new Map<string, string>()

  const findBooking = (id: string | undefined): Booking | undefined =>
    bookings.find((booking) => booking.id === id)

  const changeSeatsLeft = (tripId: string, change: number): void => {
    trips = trips.map((trip) =>
      trip.id === tripId ? { ...trip, seatsLeft: trip.seatsLeft + change } : trip,
    )
  }

  return [
    http.get<PathParams, DefaultBodyType, BookingPage | ApiError>(
      '/api/bookings',
      async ({ request }) => {
        const params = Object.fromEntries(new URL(request.url).searchParams)
        const query = listQuerySchema.safeParse(params)
        if (!query.success) return validationError(query.error)

        const { search, status, page } = query.data
        await delay(search === SLOW_SEARCH ? SLOW_RESPONSE_DELAY_MS : responseDelayMs)
        if (search === FAILING_SEARCH) return serverError()

        const searchText = search === SLOW_SEARCH ? '' : search
        const matches = bookings.filter(
          (booking) => (!status || booking.status === status) && matchesSearch(booking, searchText),
        )
        const start = (page - 1) * PAGE_SIZE

        return HttpResponse.json({
          items: matches.slice(start, start + PAGE_SIZE),
          page,
          pageSize: PAGE_SIZE,
          total: matches.length,
        })
      },
    ),

    http.get<BookingParams, DefaultBodyType, Booking | ApiError>(
      '/api/bookings/:id',
      async ({ params }) => {
        await delay(responseDelayMs)
        const booking = findBooking(params.id)
        return booking ? HttpResponse.json(booking) : bookingNotFound()
      },
    ),

    http.get<PathParams, DefaultBodyType, Trip[]>('/api/trips', async () => {
      await delay(responseDelayMs)
      return HttpResponse.json(trips)
    }),

    http.post<PathParams, DefaultBodyType, Booking | ApiError>(
      '/api/bookings',
      async ({ request }) => {
        const requestKey = request.headers.get('Idempotency-Key')
        if (!requestKey) {
          return errorResponse(400, {
            code: 'invalid_request',
            message: 'The Idempotency-Key header is missing',
          })
        }

        const body: unknown = await request.json().catch(() => null)
        const newBooking = newBookingSchema.safeParse(body)
        if (!newBooking.success) return validationError(newBooking.error)

        await delay(responseDelayMs)
        // No await from here on: two equal requests can't both pass the key check.

        const existingBooking = findBooking(bookingIdByRequestKey.get(requestKey))
        if (existingBooking) return HttpResponse.json(existingBooking)

        const { tripId, passenger, seats } = newBooking.data
        const trip = trips.find(({ id }) => id === tripId)
        if (!trip) {
          return errorResponse(400, {
            code: 'invalid_request',
            message: 'Some fields are not valid',
            fieldErrors: { tripId: 'This trip does not exist' },
          })
        }
        if (trip.seatsLeft < seats) {
          return errorResponse(409, {
            code: 'no_seats',
            message: `Only ${trip.seatsLeft} seats left on this trip`,
          })
        }

        const booking: Booking = {
          id: `BK-${FIRST_BOOKING_NUMBER + bookings.length}`,
          tripId,
          passenger,
          seats,
          priceCents: trip.priceCents * seats,
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        }
        bookings = [booking, ...bookings]
        changeSeatsLeft(tripId, -seats)
        bookingIdByRequestKey.set(requestKey, booking.id)

        return HttpResponse.json(booking, { status: 201 })
      },
    ),

    http.post<BookingParams, DefaultBodyType, Booking | ApiError>(
      '/api/bookings/:id/cancel',
      async ({ params }) => {
        await delay(responseDelayMs)
        if (params.id === FAILING_CANCEL_ID) return serverError()

        const booking = findBooking(params.id)
        if (!booking) return bookingNotFound()
        if (booking.status === 'cancelled') {
          return errorResponse(409, {
            code: 'already_cancelled',
            message: 'This booking is already cancelled',
          })
        }

        const cancelledBooking: Booking = { ...booking, status: 'cancelled' }
        bookings = bookings.map((item) => (item.id === booking.id ? cancelledBooking : item))
        changeSeatsLeft(booking.tripId, booking.seats)

        return HttpResponse.json(cancelledBooking)
      },
    ),
  ]
}
