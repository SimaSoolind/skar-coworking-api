// Tester för createBooking med tiderna från bokningsflödet (Epik 3): rätt body, inget user_id, tider med Z
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createBooking } from '../../src/api/bookings'
import { toChoiceIsoTime } from '../../src/utils/shared/bookingFlowTime'
import { findCalls, readSentBody, stubFetch } from '../helpers/helpers'

const createdBooking = {
  id: 10,
  user_id: 1,
  room_id: 1,
  start_time: '2030-01-07T08:00:00.000Z',
  end_time: '2030-01-07T10:00:00.000Z',
}

describe('createBooking från bokningsflödet', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('Givet ett val i flödet När bokningen skickas Så har body bara room_id, start_time och end_time och inget user_id', async () => {
    const fetchMock = stubFetch({ 'POST /api/bookings': { status: 201, body: createdBooking } })

    await createBooking({
      room_id: 1,
      start_time: toChoiceIsoTime('2030-01-07', 9),
      end_time: toChoiceIsoTime('2030-01-07', 11),
    })

    const calls = findCalls(fetchMock, 'POST', '/api/bookings')
    expect(calls).toHaveLength(1)
    const body = readSentBody(calls[0])
    expect(Object.keys(body).sort()).toEqual(['end_time', 'room_id', 'start_time'])
    expect(body).not.toHaveProperty('user_id')
  })

  it('Givet ett val i flödet När bokningen skickas Så slutar båda tiderna på Z', async () => {
    const fetchMock = stubFetch({ 'POST /api/bookings': { status: 201, body: createdBooking } })

    await createBooking({
      room_id: 1,
      start_time: toChoiceIsoTime('2030-01-07', 9),
      end_time: toChoiceIsoTime('2030-01-07', 11),
    })

    const calls = findCalls(fetchMock, 'POST', '/api/bookings')
    const body = readSentBody(calls[0])
    expect(body.start_time.endsWith('Z')).toBe(true)
    expect(body.end_time.endsWith('Z')).toBe(true)
  })

  it('Givet svar 201 När bokningen skickas Så returneras bokningen från backend', async () => {
    stubFetch({ 'POST /api/bookings': { status: 201, body: createdBooking } })

    const booking = await createBooking({
      room_id: 1,
      start_time: createdBooking.start_time,
      end_time: createdBooking.end_time,
    })

    expect(booking).toEqual(createdBooking)
  })

  it('Givet svar 409 När bokningen skickas Så kastas ett fel med backendens text och status 409', async () => {
    stubFetch({ 'POST /api/bookings': { status: 409, body: { error: 'Rummet är redan bokat den tiden' } } })

    await expect(
      createBooking({ room_id: 1, start_time: createdBooking.start_time, end_time: createdBooking.end_time }),
    ).rejects.toMatchObject({ message: 'Rummet är redan bokat den tiden', status: 409 })
  })
})
