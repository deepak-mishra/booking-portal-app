import type { JSX } from 'react'
import { Link } from 'react-router'
import type { Booking } from '../api/schemas.ts'
import { formatPrice } from '../formatPrice.ts'
import { StatusBadge } from './StatusBadge.tsx'

type BookingsTableProps = {
  bookings: Booking[]
}

export function BookingsTable({ bookings }: BookingsTableProps): JSX.Element {
  return (
    <div className="bookings-wrapper">
      <table className="bookings">
        <thead>
          <tr>
            <th>Booking</th>
            <th>Passenger</th>
            <th>Seats</th>
            <th>Status</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td>
                <Link to={`/bookings/${booking.id}`}>{booking.id}</Link>
              </td>
              <td>{booking.passenger.name}</td>
              <td>{booking.seats}</td>
              <td>
                <StatusBadge status={booking.status} />
              </td>
              <td>{formatPrice(booking.priceCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
