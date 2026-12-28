import type { JSX } from 'react'
import type { BookingStatus } from '../api/schemas.ts'

type StatusBadgeProps = {
  status: BookingStatus
}

export function StatusBadge({ status }: StatusBadgeProps): JSX.Element {
  return <span className={`status-${status}`}>{status}</span>
}
