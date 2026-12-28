import type { JSX } from 'react'
import { Link } from 'react-router'
import { bookingStatusSchema } from '../api/schemas.ts'
import { useDebouncedValue } from '../useDebouncedValue.ts'
import { BookingsResult } from './BookingsResult.tsx'
import { useBookingFilters } from './useBookingFilters.ts'

export function BookingsPage(): JSX.Element {
  const { search, status, page, setSearch, setStatus, setPage } = useBookingFilters()
  const debouncedSearch = useDebouncedValue(search.trim())

  return (
    <>
      <div className="page-header">
        <h1>Bookings</h1>
        <Link className="button-primary" to="/bookings/new">
          New booking
        </Link>
      </div>
      <div className="filters">
        <div className="field">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            type="search"
            placeholder="Name, email or booking ID"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            value={status ?? ''}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">all</option>
            {bookingStatusSchema.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
      <BookingsResult filters={{ search: debouncedSearch, status, page }} onPageChange={setPage} />
    </>
  )
}
