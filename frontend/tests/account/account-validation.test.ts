// Tester för utils/account/accountValidation.ts och texterna i texts/accountTexts.ts
import { describe, expect, it } from 'vitest'
import {
  findEmptyFields,
  getBackendFieldErrors,
  getPasswordStrength,
  getSummaryLines,
  noFieldErrors,
} from '../../src/utils/account/accountValidation'
import { getErrorCountText } from '../../src/texts/commonTexts'

describe('accountValidation', () => {
  it('Givet båda fälten tomma När findEmptyFields körs Så får båda sin feltext', () => {
    const fieldErrors = findEmptyFields('', '')

    expect(fieldErrors).toEqual({
      username: 'Fyll i ditt användarnamn.',
      password: 'Fyll i ditt lösenord.',
    })
  })

  it('Givet användarnamn med bara mellanslag När findEmptyFields körs Så räknas det som tomt', () => {
    const fieldErrors = findEmptyFields('   ', 'hemligt123')

    expect(fieldErrors.username).toBe('Fyll i ditt användarnamn.')
    expect(fieldErrors.password).toBe('')
  })

  it('Givet lösenord med bara mellanslag När findEmptyFields körs Så räknas det inte som tomt', () => {
    const fieldErrors = findEmptyFields('sima', '   ')

    expect(fieldErrors).toEqual(noFieldErrors)
  })

  it('Givet fel vid båda fälten När getSummaryLines körs Så kommer användarnamnet först', () => {
    const lines = getSummaryLines({ username: 'fel ett', password: 'fel två' })

    expect(lines).toEqual([
      { fieldId: 'username', text: 'fel ett' },
      { fieldId: 'password', text: 'fel två' },
    ])
  })

  it('Givet inga fel När getSummaryLines körs Så blir listan tom', () => {
    expect(getSummaryLines(noFieldErrors)).toEqual([])
  })

  it('Givet backendtext som börjar med Lösenord När getBackendFieldErrors körs Så hamnar felet vid lösenordet', () => {
    const fieldErrors = getBackendFieldErrors('Lösenordet måste ha minst 8 tecken')

    expect(fieldErrors).toEqual({ username: '', password: 'Lösenordet måste ha minst 8 tecken' })
  })

  it('Givet annan backendtext När getBackendFieldErrors körs Så hamnar felet vid användarnamnet', () => {
    const fieldErrors = getBackendFieldErrors('Användarnamn får bara ha bokstäver')

    expect(fieldErrors).toEqual({ username: 'Användarnamn får bara ha bokstäver', password: '' })
  })

  it('Givet antal fel När getErrorCountText körs Så blir rubriken Det finns n fel', () => {
    expect(getErrorCountText(1)).toBe('Det finns 1 fel')
    expect(getErrorCountText(2)).toBe('Det finns 2 fel')
  })

  it('Givet lösenord av olika längd När getPasswordStrength körs Så följer styrkan gränserna 12 och 16', () => {
    expect(getPasswordStrength('')).toBe('empty')
    expect(getPasswordStrength('a'.repeat(11))).toBe('weak')
    expect(getPasswordStrength('a'.repeat(12))).toBe('okay')
    expect(getPasswordStrength('a'.repeat(15))).toBe('okay')
    expect(getPasswordStrength('a'.repeat(16))).toBe('strong')
  })
})
