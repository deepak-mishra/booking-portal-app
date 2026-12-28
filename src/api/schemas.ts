import { z } from 'zod'

export const bookingStatusSchema = z.enum(['pending', 'confirmed', 'cancelled'])

const passengerSchema = z.object({
  name: z.string().trim().min(1, 'Enter the passenger name'),
  email: z.email('Enter a valid email'),
})

export const bookingSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  passenger: passengerSchema,
  seats: z.number().int().positive(),
  priceCents: z.number().int().nonnegative(),
  status: bookingStatusSchema,
  createdAt: z.iso.datetime(),
})

export const bookingPageSchema = z.object({
  items: z.array(bookingSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
})

export const tripSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  departsAt: z.iso.datetime(),
  priceCents: z.number().int().nonnegative(),
  seatsLeft: z.number().int().nonnegative(),
})

export const newBookingSchema = z.object({
  tripId: z.string().min(1, 'Choose a trip'),
  passenger: passengerSchema,
  seats: z.number().int().min(1, 'Book at least one seat'),
})

export const apiErrorSchema = z.object({
  code: z.enum(['invalid_request', 'not_found', 'no_seats', 'already_cancelled', 'server_error']),
  message: z.string(),
  // Keys are field paths, for example "passenger.email".
  fieldErrors: z.record(z.string(), z.string()).optional(),
})

export type BookingStatus = z.infer<typeof bookingStatusSchema>
export type Booking = z.infer<typeof bookingSchema>
export type BookingPage = z.infer<typeof bookingPageSchema>
export type Trip = z.infer<typeof tripSchema>
export type NewBooking = z.infer<typeof newBookingSchema>
export type ApiError = z.infer<typeof apiErrorSchema>
