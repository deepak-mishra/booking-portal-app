import type { JSX } from 'react'

type PaginationProps = {
  page: number
  pageCount: number
  isLoading: boolean
  onPageChange: (page: number) => void
}

export function Pagination({
  page,
  pageCount,
  isLoading,
  onPageChange,
}: PaginationProps): JSX.Element {
  return (
    <nav aria-label="Pages">
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </button>
      <span>
        {' '}
        Page {page} of {pageCount}{' '}
      </span>
      <button
        type="button"
        disabled={isLoading || page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  )
}
