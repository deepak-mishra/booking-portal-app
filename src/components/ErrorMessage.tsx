import type { JSX } from 'react'

type ErrorMessageProps = {
  error: Error
  onRetry: () => void
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps): JSX.Element {
  return (
    <div className="alert" role="alert">
      <p>Error: {error.message}</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}
