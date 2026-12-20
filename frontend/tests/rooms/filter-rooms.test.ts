// Tester för filterRooms i hooks/shared/useRoomFilter.ts: filtret på sidan Rum
import { describe, expect, it } from 'vitest'
import { filterRooms } from '../../src/hooks/shared/useRoomFilter'
import type { Room } from '../../src/types/room'

const rooms: Room[] = [
  { id: 1, name: 'Holmen', capacity: 8, type: 'conference' },
  { id: 2, name: 'Fjärden', capacity: 4, type: 'conference' },
  { id: 3, name: 'Viken', capacity: 1, type: 'workspace' },
  { id: 7, name: 'Ön', capacity: 12, type: 'conference' },
]

const getNames = (foundRooms: Room[]) => foundRooms.map((room) => room.name)

describe('filterRooms', () => {
  it('Givet alla rum, när typen är alla och antal personer 0, så visas alla rum', () => {
    expect(filterRooms(rooms, 'all', 0)).toHaveLength(4)
  })

  it('Givet alla rum, när typen är conference, så visas bara konferensrum', () => {
    expect(getNames(filterRooms(rooms, 'conference', 0))).toEqual(['Holmen', 'Fjärden', 'Ön'])
  })

  it('Givet alla rum, när typen är workspace, så visas bara arbetsplatser', () => {
    expect(getNames(filterRooms(rooms, 'workspace', 0))).toEqual(['Viken'])
  })

  it('Givet alla rum, när 8 personer ska få plats, så visas bara rum med plats för minst 8', () => {
    expect(getNames(filterRooms(rooms, 'all', 8))).toEqual(['Holmen', 'Ön'])
  })

  it('Givet alla rum, när typen är conference och 8 personer ska få plats, så gäller båda villkoren', () => {
    expect(getNames(filterRooms(rooms, 'conference', 12))).toEqual(['Ön'])
  })

  it('Givet alla rum, när typen är workspace och 4 personer ska få plats, så blir resultatet tomt', () => {
    expect(filterRooms(rooms, 'workspace', 4)).toEqual([])
  })

  it('Givet en tom lista, när något filter väljs, så blir resultatet tomt', () => {
    expect(filterRooms([], 'all', 0)).toEqual([])
  })
})
