import { useActionState, type JSX } from 'react'
import { useNavigate } from 'react-router'
import { RequestError } from '../api/client.ts'
import type { ApiError, Trip } from '../api/schemas.ts'
import { useCreateBooking } from '../api/useCreateBooking.ts'
import { FormField } from '../components/FormField.tsx'
import { SubmitButton } from '../components/SubmitButton.tsx'
import { formatPrice } from '../formatPrice.ts'

type FormValues = {
  tripId: string
  name: string
  email: string
  seats: string
}

type FormState = {
  values: FormValues
  requestKey?: string
  error?: ApiError
}

const EMPTY_FORM: FormState = {
  values: { tripId: '', name: '', email: '', seats: '1' },
}

const NO_CONNECTION: ApiError = {
  code: 'server_error',
  message: "We couldn't reach the server. Please try again.",
}

// Sending the same data again is a retry and keeps its key. Changed data gets a new one.
function getRequestKey(previous: FormState, values: FormValues): string {
  const isRetry = JSON.stringify(previous.values) === JSON.stringify(values)
  return isRetry && previous.requestKey ? previous.requestKey : crypto.randomUUID()
}

type NewBookingFormProps = {
  trips: Trip[]
}

export function NewBookingForm({ trips }: NewBookingFormProps): JSX.Element {
  const navigate = useNavigate()
  const createBooking = useCreateBooking()
  const [{ values, error }, formAction] = useActionState(saveBooking, EMPTY_FORM)

  async function saveBooking(previous: FormState, formData: FormData): Promise<FormState> {
    const values = Object.fromEntries(formData) as FormValues
    const requestKey = getRequestKey(previous, values)
    const { tripId, name, email, seats } = values

    try {
      const booking = await createBooking.mutateAsync({
        newBooking: { tripId, passenger: { name, email }, seats: Number(seats) },
        requestKey,
      })
      navigate(`/bookings/${booking.id}`)
      return { values, requestKey }
    } catch (error) {
      // React 19 clears the form after the action, so return what the user typed.
      const details = error instanceof RequestError ? error.details : NO_CONNECTION
      return { values, requestKey, error: details }
    }
  }

  return (
    <form className="booking-form" action={formAction} noValidate>
      {error && (
        <p className="alert" role="alert">
          {error.message}
        </p>
      )}
      <div className="field">
        <label htmlFor="tripId">Trip</label>
        {/* Without the key, the select goes back to "Choose a trip" after an error. */}
        <select
          key={values.tripId}
          id="tripId"
          name="tripId"
          defaultValue={values.tripId}
          aria-invalid={Boolean(error?.fieldErrors?.tripId)}
        >
          <option value="">Choose a trip</option>
          {trips.map((trip) => (
            <option key={trip.id} value={trip.id} disabled={trip.seatsLeft === 0}>
              {trip.from} to {trip.to}, {formatPrice(trip.priceCents)}, {trip.seatsLeft} left
            </option>
          ))}
        </select>
        {error?.fieldErrors?.tripId && <p className="field-error">{error.fieldErrors.tripId}</p>}
      </div>
      <FormField
        name="name"
        label="Passenger name"
        defaultValue={values.name}
        error={error?.fieldErrors?.['passenger.name']}
      />
      <FormField
        name="email"
        label="Email"
        type="email"
        defaultValue={values.email}
        error={error?.fieldErrors?.['passenger.email']}
      />
      <FormField
        name="seats"
        label="Seats"
        type="number"
        min={1}
        defaultValue={values.seats}
        error={error?.fieldErrors?.seats}
      />
      <SubmitButton label="Book" />
    </form>
  )
}
