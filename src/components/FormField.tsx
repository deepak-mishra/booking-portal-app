import type { ComponentProps, JSX } from 'react'

type FormFieldProps = ComponentProps<'input'> & {
  name: string
  label: string
  error?: string
}

export function FormField({ name, label, error, ...inputProps }: FormFieldProps): JSX.Element {
  const errorId = `${name}-error`

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
