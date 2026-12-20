// Bokningar: varje funktion anropar en funktion i src/controllers/booking-controller.ts
import type { AdminBooking } from '../types/admin.ts'
import type { Booking, BookingInput } from '../types/booking.ts'
import { sendRequest } from './http.ts'

// GET /bookings → getBookings. User får sina egna
export const getBookings = async () => {
  const response = await sendRequest('/bookings', 'GET')
  const bookings: Booking[] = await response.json()
  return bookings
}

// Samma adress, men Admin får alla bokningar med användarnamn (JOIN)
export const getAdminBookings = async () => {
  const response = await sendRequest('/bookings', 'GET')
  const bookings: AdminBooking[] = await response.json()
  return bookings
}

// POST /bookings → createBooking. 409 om tiden krockar
export const createBooking = async (newBooking: BookingInput) => {
  const response = await sendRequest('/bookings', 'POST', newBooking)
  const booking: Booking = await response.json()
  return booking
}

// PUT /bookings/:id → updateBooking. 403 om bokningen inte är min
export const updateBooking = async (bookingId: number, changedBooking: BookingInput) => {
  const response = await sendRequest('/bookings/' + bookingId, 'PUT', changedBooking)
  const booking: Booking = await response.json()
  return booking
}

// DELETE /bookings/:id → deleteBooking. Svarar 204 utan innehåll
export const deleteBooking = async (bookingId: number) => {
  await sendRequest('/bookings/' + bookingId, 'DELETE')
}
