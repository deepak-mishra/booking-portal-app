import type { JSX } from 'react'
import { Link, useParams } from 'react-router'
import { useBooking } from '../api/useBookings.ts'
import { useCancelBooking } from '../api/useCancelBooking.ts'
import { ErrorMessage } from '../components/ErrorMessage.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { formatPrice } from '../formatPrice.ts'

export function BookingDetailsPage(): JSX.Element {
  const { id = '' } = useParams()
  const { data: booking, isPending, isError, error, refetch } = useBooking(id)
  const cancelBooking = useCancelBooking(id)

  if (isPending) return <p role="status">Loading booking...</p>
  if (isError) return <ErrorMessage error={error} onRetry={refetch} />

  return (
    <>
      <Link to="/bookings">All bookings</Link>
      <div className="page-header">
        <h1>Booking {id}</h1>
      </div>
      <dl className="booking-details">
        <dt>Passenger</dt>
        <dd>{booking.passenger.name}</dd>
        <dt>Email</dt>
        <dd>{booking.passenger.email}</dd>
        <dt>Trip</dt>
        <dd>{booking.tripId}</dd>
        <dt>Seats</dt>
        <dd>{booking.seats}</dd>
        <dt>Price</dt>
        <dd>{formatPrice(booking.priceCents)}</dd>
        <dt>Status</dt>
        <dd>
          <StatusBadge status={booking.status} />
        </dd>
      </dl>
      <button
        type="button"
        disabled={booking.status === 'cancelled' || cancelBooking.isPending}
        onClick={() => cancelBooking.mutate()}
      >
        Cancel booking
      </button>
      {cancelBooking.isError && (
        <p className="alert" role="alert">
          The booking wasn't cancelled: {cancelBooking.error.message}
        </p>
      )}
    </>
  )
}
