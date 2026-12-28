import type { JSX } from 'react'
import { Link } from 'react-router'
import { useTrips } from '../api/useBookings.ts'
import { ErrorMessage } from '../components/ErrorMessage.tsx'
import { NewBookingForm } from './NewBookingForm.tsx'

export function NewBookingPage(): JSX.Element {
  const { data: trips, isPending, isError, error, refetch } = useTrips()

  if (isPending) return <p role="status">Loading trips...</p>
  if (isError) return <ErrorMessage error={error} onRetry={refetch} />

  return (
    <>
      <Link to="/bookings">All bookings</Link>
      <div className="page-header">
        <h1>New booking</h1>
      </div>
      <NewBookingForm trips={trips} />
    </>
  )
}
