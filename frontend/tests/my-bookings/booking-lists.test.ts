// Tester för utils/my-bookings/bookingLists.ts: kommande, tidigare, pågår nu och adressen för Ändra tid
import { describe, expect, it } from 'vitest'
import { getChangePath, isOngoingBooking, splitBookings } from '../../src/utils/my-bookings/bookingLists'
import type { Booking } from '../../src/types/booking'

const now = new Date(2030, 0, 7, 10, 0, 0)

const makeBooking = (id: number, startTime: Date, endTime: Date): Booking => {
  return { id, user_id: 1, room_id: 1, start_time: startTime.toISOString(), end_time: endTime.toISOString() }
}

const laterBooking = makeBooking(1, new Date(2030, 0, 9, 9), new Date(2030, 0, 9, 11))
const soonBooking = makeBooking(2, new Date(2030, 0, 8, 9), new Date(2030, 0, 8, 11))
const oldBooking = makeBooking(3, new Date(2030, 0, 5, 9), new Date(2030, 0, 5, 11))
const olderBooking = makeBooking(4, new Date(2030, 0, 4, 9), new Date(2030, 0, 4, 11))
const ongoingBooking = makeBooking(5, new Date(2030, 0, 7, 9), new Date(2030, 0, 7, 11))

describe('splitBookings', () => {
  it('Givet bokningar före och efter nu När listan delas Så hamnar framtida i kommande och passerade i tidigare', () => {
    const result = splitBookings([oldBooking, soonBooking], now)

    expect(result.upcoming).toEqual([soonBooking])
    expect(result.past).toEqual([oldBooking])
  })

  it('Givet flera kommande bokningar När listan delas Så är den närmaste först', () => {
    const result = splitBookings([laterBooking, soonBooking], now)

    expect(result.upcoming.map((booking) => booking.id)).toEqual([2, 1])
  })

  it('Givet flera tidigare bokningar När listan delas Så är den senaste först', () => {
    const result = splitBookings([olderBooking, oldBooking], now)

    expect(result.past.map((booking) => booking.id)).toEqual([3, 4])
  })

  it('Givet en bokning som pågår nu När listan delas Så ligger den bland de kommande', () => {
    const result = splitBookings([ongoingBooking], now)

    expect(result.upcoming).toEqual([ongoingBooking])
    expect(result.past).toEqual([])
  })

  it('Givet en bokning som slutar exakt nu När listan delas Så är den tidigare', () => {
    const endsNow = makeBooking(6, new Date(2030, 0, 7, 8), new Date(2030, 0, 7, 10))

    const result = splitBookings([endsNow], now)

    expect(result.past).toEqual([endsNow])
    expect(result.upcoming).toEqual([])
  })

  it('Givet en bokning som börjar exakt nu När listan delas Så är den kommande', () => {
    const startsNow = makeBooking(7, new Date(2030, 0, 7, 10), new Date(2030, 0, 7, 12))

    const result = splitBookings([startsNow], now)

    expect(result.upcoming).toEqual([startsNow])
  })

  it('Givet en tom lista När listan delas Så är båda listorna tomma', () => {
    expect(splitBookings([], now)).toEqual({ upcoming: [], past: [] })
  })
})

describe('isOngoingBooking', () => {
  it('Givet en bokning mellan start och slut När den kontrolleras Så pågår den', () => {
    expect(isOngoingBooking(ongoingBooking, now)).toBe(true)
  })

  it('Givet en bokning som börjar exakt nu När den kontrolleras Så pågår den', () => {
    const startsNow = makeBooking(7, new Date(2030, 0, 7, 10), new Date(2030, 0, 7, 12))

    expect(isOngoingBooking(startsNow, now)).toBe(true)
  })

  it('Givet en bokning som slutar exakt nu När den kontrolleras Så pågår den inte', () => {
    const endsNow = makeBooking(6, new Date(2030, 0, 7, 8), new Date(2030, 0, 7, 10))

    expect(isOngoingBooking(endsNow, now)).toBe(false)
  })

  it('Givet en framtida bokning När den kontrolleras Så pågår den inte', () => {
    expect(isOngoingBooking(soonBooking, now)).toBe(false)
  })

  it('Givet en passerad bokning När den kontrolleras Så pågår den inte', () => {
    expect(isOngoingBooking(oldBooking, now)).toBe(false)
  })
})

describe('getChangePath', () => {
  it('Givet bokning 10 i rum 1 mån 7 jan 09-11 När adressen byggs Så är den /book med samma rum och tid och change=10', () => {
    const booking = makeBooking(10, new Date(2030, 0, 7, 9), new Date(2030, 0, 7, 11))

    expect(getChangePath(booking)).toBe('/book?date=2030-01-07&start=9&end=11&room=1&change=10')
  })
})
