import { useSearchParams, type NavigateOptions } from 'react-router'
import { bookingStatusSchema, type BookingStatus } from '../api/schemas.ts'

type BookingUrlFilters = {
  search: string
  status?: BookingStatus
  page: number
  setSearch: (search: string) => void
  setStatus: (status: string) => void
  setPage: (page: number) => void
}

function parsePage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export function useBookingFilters(): BookingUrlFilters {
  const [searchParams, setSearchParams] = useSearchParams()

  // An empty value removes the filter from the URL.
  function updateUrl(changes: Record<string, string>, options?: NavigateOptions): void {
    setSearchParams((params) => {
      for (const [name, value] of Object.entries(changes)) {
        if (value) params.set(name, value)
        else params.delete(name)
      }
      return params
    }, options)
  }

  return {
    search: searchParams.get('search') ?? '',
    status: bookingStatusSchema.safeParse(searchParams.get('status')).data,
    page: parsePage(searchParams.get('page')),
    setSearch: (search) => updateUrl({ search, page: '' }, { replace: true }),
    setStatus: (status) => updateUrl({ status, page: '' }),
    setPage: (page) => updateUrl({ page: String(page) }),
  }
}
