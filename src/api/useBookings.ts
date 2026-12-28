import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'
import { request } from './client.ts'
import {
  bookingPageSchema,
  bookingSchema,
  tripSchema,
  type Booking,
  type BookingPage,
  type BookingStatus,
  type Trip,
} from './schemas.ts'

export type BookingFilters = {
  page: number
  search?: string
  status?: BookingStatus
}

function toQueryString({ page, search, status }: BookingFilters): string {
  const params = new URLSearchParams({ page: String(page) })
  if (search) params.set('search', search)
  if (status) params.set('status', status)
  return params.toString()
}

export function useBookings(filters: BookingFilters): UseQueryResult<BookingPage> {
  return useQuery({
    queryKey: ['bookings', filters],
    queryFn: () => request(`/bookings?${toQueryString(filters)}`, bookingPageSchema),
    placeholderData: keepPreviousData,
  })
}

export function useBooking(id: string): UseQueryResult<Booking> {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => request(`/bookings/${id}`, bookingSchema),
  })
}

export function useTrips(): UseQueryResult<Trip[]> {
  return useQuery({
    queryKey: ['trips'],
    queryFn: () => request('/trips', tripSchema.array()),
  })
}
