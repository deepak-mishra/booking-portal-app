import type { Booking, BookingStatus, Trip } from '../api/schemas.ts'

const SEED_BOOKING_COUNT = 45
export const FIRST_BOOKING_NUMBER = 1001
const NEWEST_BOOKING_TIME = Date.UTC(2026, 11, 28, 9, 0)
const HOUR_IN_MS = 60 * 60 * 1000

const PASSENGER_NAMES = [
  'Anna Weber',
  'Jonas Fischer',
  'Maria Rossi',
  'Lukas Novak',
  'Sofia Garcia',
  'Peter Jansen',
  'Elena Popescu',
]

const STATUSES: BookingStatus[] = ['confirmed', 'pending', 'confirmed', 'cancelled']

export const seedTrips: Trip[] = [
  {
    id: 'trip-1',
    from: 'Berlin',
    to: 'Prague',
    departsAt: '2027-02-01T08:00:00Z',
    priceCents: 2490,
    seatsLeft: 24,
  },
  {
    id: 'trip-2',
    from: 'Berlin',
    to: 'Hamburg',
    departsAt: '2027-02-01T09:30:00Z',
    priceCents: 1590,
    seatsLeft: 12,
  },
  {
    id: 'trip-3',
    from: 'Munich',
    to: 'Vienna',
    departsAt: '2027-02-02T07:15:00Z',
    priceCents: 2990,
    seatsLeft: 1,
  },
  {
    id: 'trip-4',
    from: 'Cologne',
    to: 'Brussels',
    departsAt: '2027-02-02T12:00:00Z',
    priceCents: 1990,
    seatsLeft: 0,
  },
  {
    id: 'trip-5',
    from: 'Frankfurt',
    to: 'Zurich',
    departsAt: '2027-02-03T06:45:00Z',
    priceCents: 3490,
    seatsLeft: 8,
  },
]

function createSeedBooking(index: number): Booking {
  const name = PASSENGER_NAMES[index % PASSENGER_NAMES.length]
  const trip = seedTrips[index % seedTrips.length]
  const seats = (index % 3) + 1

  return {
    id: `BK-${FIRST_BOOKING_NUMBER + index}`,
    tripId: trip.id,
    passenger: {
      name,
      email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
    },
    seats,
    priceCents: trip.priceCents * seats,
    status: STATUSES[index % STATUSES.length],
    createdAt: new Date(NEWEST_BOOKING_TIME - index * HOUR_IN_MS).toISOString(),
  }
}

// Newest first, the same order the API returns.
export const seedBookings: Booking[] = Array.from({ length: SEED_BOOKING_COUNT }, (_, index) =>
  createSeedBooking(index),
)
