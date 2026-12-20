// Tester för kontrollerna i utils/admin/roomValidation.ts (Epik 5, story 5.2)
import { describe, expect, it } from 'vitest'
import { findRoomErrors, getBackendRoomErrors, getRoomSummaryLines } from '../../src/utils/admin/roomValidation'

describe('findRoomErrors', () => {
  it('Givet namn och antal 6 När formuläret kontrolleras Så finns inga fel', () => {
    expect(findRoomErrors('Kobben', '6')).toEqual({ name: '', capacity: '' })
  })

  it('Givet bara blanksteg som namn När formuläret kontrolleras Så blir felet Fyll i rummets namn.', () => {
    expect(findRoomErrors('   ', '6').name).toBe('Fyll i rummets namn.')
  })

  it('Givet antal "", "0", "1.5" eller "abc" När formuläret kontrolleras Så blir felet Antal personer måste vara minst 1.', () => {
    for (const capacity of ['', '0', '1.5', 'abc', '-3']) {
      expect(findRoomErrors('Kobben', capacity).capacity).toBe('Antal personer måste vara minst 1.')
    }
  })
})

describe('getBackendRoomErrors och getRoomSummaryLines', () => {
  it('Givet backendtext om kapacitet När felet fördelas Så hamnar det vid Antal personer', () => {
    expect(getBackendRoomErrors('Kapacitet måste vara minst 1')).toEqual({
      name: '',
      capacity: 'Kapacitet måste vara minst 1',
    })
  })

  it('Givet annan backendtext När felet fördelas Så hamnar det vid Namn', () => {
    expect(getBackendRoomErrors('Det finns redan ett rum med det namnet.')).toEqual({
      name: 'Det finns redan ett rum med det namnet.',
      capacity: '',
    })
  })

  it('Givet två fel När sammanfattningen byggs Så blir det två rader med fältens id i ordning', () => {
    const lines = getRoomSummaryLines({ name: 'a', capacity: 'b' })
    expect(lines.map((line) => line.fieldId)).toEqual(['room-name', 'room-capacity'])
  })
})
