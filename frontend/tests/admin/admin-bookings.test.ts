// Tester för de rena funktionerna i utils/admin/adminBookings.ts och texts/adminTexts.ts (Epik 5, story 5.1)
import { describe, expect, it } from 'vitest'
import {
  buildAdminBookingItem,
  filterAdminBookings,
  getClockText,
  getOccupancyNow,
  getOccupancyToday,
} from '../../src/utils/admin/adminBookings'
import { getBookedNowText, getBookingCountText, getOccupancyCountText } from '../../src/texts/adminTexts'
import type { AdminBooking } from '../../src/types/admin'
import type { Room } from '../../src/types/room'

const rooms: Room[] = [
  { id: 1, name: 'Holmen', capacity: 8, type: 'conference' },
  { id: 2, name: 'Viken', capacity: 1, type: 'workspace' },
  { id: 3, name: 'Kobben', capacity: 6, type: 'conference' },
]

const makeBooking = (id: number, roomId: number, username: string, day: number, hour: number): AdminBooking => {
  const start = new Date(2026, 10, day, hour, 0)
  const end = new Date(2026, 10, day, hour + 2, 0)
  return { id, user_id: id, room_id: roomId, username, start_time: start.toISOString(), end_time: end.toISOString() }
}

const lateBooking = makeBooking(10, 1, 'Kim.W', 17, 9)
const earlyBooking = makeBooking(11, 2, 'anna', 16, 13)
const sameRoomBooking = makeBooking(12, 2, 'sima', 16, 15)
const bookings = [lateBooking, earlyBooking, sameRoomBooking]

describe('filterAdminBookings', () => {
  it('Givet tre bokningar När inget filter är satt (tom sökning, rum 0, tomt datum) Så visas alla, tidigast först', () => {
    const result = filterAdminBookings(bookings, '', 0, '')
    expect(result.map((booking) => booking.id)).toEqual([11, 12, 10])
  })

  it('Givet bokningar När sökningen är kim Så matchar Kim.W oavsett stora och små bokstäver', () => {
    const result = filterAdminBookings(bookings, 'kIM', 0, '')
    expect(result.map((booking) => booking.id)).toEqual([10])
  })

  it('Givet bokningar När rummet är 2 Så visas bara bokningar i rum 2', () => {
    const result = filterAdminBookings(bookings, '', 2, '')
    expect(result.map((booking) => booking.id)).toEqual([11, 12])
  })

  it('Givet bokningar När datumet är 2026-11-17 Så visas bara den dagens bokningar', () => {
    const result = filterAdminBookings(bookings, '', 0, '2026-11-17')
    expect(result.map((booking) => booking.id)).toEqual([10])
  })

  it('Givet bokningar När sökning, rum och datum inte passar tillsammans Så blir listan tom', () => {
    expect(filterAdminBookings(bookings, 'anna', 1, '')).toEqual([])
  })
})

describe('getOccupancyNow och getOccupancyToday', () => {
  it('Givet en bokning som pågår När klockan är 14:00 den 16 nov Så är 1 av 3 rum bokade just nu, bokade stapeln först', () => {
    const now = new Date(2026, 10, 16, 14, 0)
    const occupancy = getOccupancyNow(bookings, rooms, now)
    expect(occupancy.countText).toBe('1 av 3')
    expect(occupancy.bars).toEqual([true, false, false])
  })

  it('Givet två bokningar i samma rum samma dag När beläggning i dag räknas Så räknas rummet en gång', () => {
    const now = new Date(2026, 10, 16, 8, 0)
    const occupancy = getOccupancyToday(bookings, rooms, now)
    expect(occupancy.countText).toBe('1 av 3')
    expect(occupancy.bars).toHaveLength(3)
  })

  it('Givet inga bokningar När beläggning räknas Så är 0 av 3 rum bokade och inga staplar bokade', () => {
    const occupancy = getOccupancyNow([], rooms, new Date(2026, 10, 16, 8, 0))
    expect(occupancy.countText).toBe('0 av 3')
    expect(occupancy.bars).toEqual([false, false, false])
  })

  it('Givet en bokning som slutar 11:00 När klockan är exakt 11:00 Så är den inte längre bokad just nu', () => {
    const booking = makeBooking(20, 1, 'anna', 16, 9)
    const occupancy = getOccupancyNow([booking], rooms, new Date(2026, 10, 16, 11, 0))
    expect(occupancy.countText).toBe('0 av 3')
  })
})

describe('getClockText och buildAdminBookingItem', () => {
  it('Givet klockan 9:05 När texten byggs Så blir den 09:05', () => {
    expect(getClockText(new Date(2026, 10, 16, 9, 5))).toBe('09:05')
  })

  it('Givet en bokning När raden byggs Så kommer id från bokningen och texterna innehåller rum, användare och tid', () => {
    const item = buildAdminBookingItem(lateBooking, rooms)
    expect(item.id).toBe(10)
    expect(item.roomName).toBe('Holmen')
    expect(item.username).toBe('Kim.W')
    expect(item.removeLabel).toBe('Ta bort bokning: Holmen, Kim.W, ' + item.timeText)
    expect(item.dialogText).toBe('Rum: Holmen · Användare: Kim.W · Tid: ' + item.timeText)
    expect(item.timeText).toContain('09:00–11:00')
  })
})

describe('texter för admin', () => {
  it('Givet antal bokningar När texten byggs Så blir 0 "0 bokningar", 1 "1 bokning · tidigast först" och 5 "5 bokningar · tidigast först"', () => {
    expect(getBookingCountText(0)).toBe('0 bokningar')
    expect(getBookingCountText(1)).toBe('1 bokning · tidigast först')
    expect(getBookingCountText(5)).toBe('5 bokningar · tidigast först')
  })

  it('Givet 3 av 7 rum När texterna byggs Så blir de "3 av 7" och "rum är bokade just nu (09:30)"', () => {
    expect(getOccupancyCountText(3, 7)).toBe('3 av 7')
    expect(getBookedNowText('09:30')).toBe('rum är bokade just nu (09:30)')
  })
})
