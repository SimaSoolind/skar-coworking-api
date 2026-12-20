// Tester för api/bookings: hämta, skapa, ändra och ta bort bokningar (Epik 4)
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createBooking, deleteBooking, getBookings, updateBooking } from '../../src/api/bookings'
import type { Booking, BookingInput } from '../../src/types/booking'
import { findCalls, readSentBody, stubFetch } from '../helpers/helpers'

const holmenBooking: Booking = {
  id: 10,
  user_id: 1,
  room_id: 1,
  start_time: '2026-12-20T08:00:00.000Z',
  end_time: '2026-12-20T09:00:00.000Z',
}
const bookingInput: BookingInput = {
  room_id: 1,
  start_time: '2026-12-20T08:00:00.000Z',
  end_time: '2026-12-20T09:00:00.000Z',
}

describe('bookings api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 1: getBookings anropar GET /api/bookings och returnerar listan', async () => {
    const fetchMock = stubFetch({ 'GET /api/bookings': { status: 200, body: [holmenBooking] } })

    const bookings = await getBookings()

    expect(bookings).toEqual([holmenBooking])
    expect(findCalls(fetchMock, 'GET', '/api/bookings')).toHaveLength(1)
  })

  it('kriterium 2: SÄKERHET createBooking skickar POST med exakt room_id, start_time och end_time och inget user_id', async () => {
    const fetchMock = stubFetch({ 'POST /api/bookings': { status: 201, body: holmenBooking } })

    await createBooking(bookingInput)

    const calls = findCalls(fetchMock, 'POST', '/api/bookings')
    expect(calls).toHaveLength(1)
    const body = readSentBody(calls[0])
    expect(body).toEqual(bookingInput)
    expect(body).not.toHaveProperty('user_id')
  })

  it('kriterium 3: updateBooking skickar PUT /api/bookings/10 utan user_id i body', async () => {
    const fetchMock = stubFetch({ 'PUT /api/bookings/10': { status: 200, body: holmenBooking } })

    await updateBooking(10, bookingInput)

    const calls = findCalls(fetchMock, 'PUT', '/api/bookings/10')
    expect(calls).toHaveLength(1)
    const body = readSentBody(calls[0])
    expect(body).toEqual(bookingInput)
    expect(body).not.toHaveProperty('user_id')
  })

  it('kriterium 4: deleteBooking skickar DELETE /api/bookings/10', async () => {
    const fetchMock = stubFetch({ 'DELETE /api/bookings/10': { status: 204 } })

    await deleteBooking(10)

    expect(findCalls(fetchMock, 'DELETE', '/api/bookings/10')).toHaveLength(1)
  })
})
