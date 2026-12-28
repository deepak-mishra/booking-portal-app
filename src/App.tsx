import type { JSX } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import './App.css'
import { BookingDetailsPage } from './pages/BookingDetailsPage.tsx'
import { BookingsPage } from './pages/BookingsPage.tsx'
import { NewBookingPage } from './pages/NewBookingPage.tsx'

function App(): JSX.Element {
  return (
    <>
      <header className="app-header">
        <Link to="/bookings">Booking portal</Link>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/bookings" replace />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/bookings/new" element={<NewBookingPage />} />
          <Route path="/bookings/:id" element={<BookingDetailsPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
