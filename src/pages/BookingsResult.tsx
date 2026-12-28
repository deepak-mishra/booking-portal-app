import type { JSX } from 'react'
import { useBookings, type BookingFilters } from '../api/useBookings.ts'
import { BookingsTable } from '../components/BookingsTable.tsx'
import { ErrorMessage } from '../components/ErrorMessage.tsx'
import { Pagination } from '../components/Pagination.tsx'

type BookingsResultProps = {
  filters: BookingFilters
  onPageChange: (page: number) => void
}

export function BookingsResult({ filters, onPageChange }: BookingsResultProps): JSX.Element {
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useBookings(filters)

  if (isPending) return <p role="status">Loading bookings...</p>
  if (isError) return <ErrorMessage error={error} onRetry={refetch} />
  if (data.total === 0) return <p>No bookings found.</p>

  if (data.items.length === 0) {
    return (
      <button type="button" onClick={() => onPageChange(1)}>
        This page is empty. Go to page 1
      </button>
    )
  }

  return (
    <div aria-busy={isPlaceholderData}>
      <BookingsTable bookings={data.items} />
      <div className="table-footer">
        <p>
          Showing {data.items.length} of {data.total}
        </p>
        <Pagination
          page={filters.page}
          pageCount={Math.ceil(data.total / data.pageSize)}
          isLoading={isPlaceholderData}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  )
}
