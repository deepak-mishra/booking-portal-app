import type { JSX } from 'react'
import { useFormStatus } from 'react-dom'

type SubmitButtonProps = {
  label: string
}

// useFormStatus only works in a component inside the form.
export function SubmitButton({ label }: SubmitButtonProps): JSX.Element {
  const { pending } = useFormStatus()

  return (
    <button className="button-primary" type="submit" disabled={pending}>
      {pending ? 'Saving...' : label}
    </button>
  )
}
