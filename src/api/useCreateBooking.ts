import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query'
import { request } from './client.ts'
import { bookingSchema, type Booking, type NewBooking } from './schemas.ts'

type CreateBookingInput = {
  newBooking: NewBooking
  requestKey: string
}

export function useCreateBooking(): UseMutationResult<Booking, Error, CreateBookingInput> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ newBooking, requestKey }) =>
      request('/bookings', bookingSchema, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestKey },
        body: JSON.stringify(newBooking),
      }),
    onSettled: () => queryClient.invalidateQueries(),
  })
}
