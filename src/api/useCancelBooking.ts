import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query'
import { request } from './client.ts'
import { bookingSchema, type Booking } from './schemas.ts'

type Snapshot = { previous?: Booking }

export function useCancelBooking(id: string): UseMutationResult<Booking, Error, void, Snapshot> {
  const queryClient = useQueryClient()
  const queryKey = ['booking', id]

  return useMutation({
    mutationFn: () => request(`/bookings/${id}/cancel`, bookingSchema, { method: 'POST' }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<Booking>(queryKey)
      queryClient.setQueryData<Booking>(queryKey, (old) => old && { ...old, status: 'cancelled' })
      return { previous }
    },
    onError: (_error, _variables, snapshot) => {
      queryClient.setQueryData(queryKey, snapshot?.previous)
    },
    // Lists and seat numbers change too, so refresh everything.
    onSettled: () => queryClient.invalidateQueries(),
  })
}
