// Tester för utils/account/returnPath.ts: bara adresser som börjar med /book? godkänns (skydd mot open redirect, Epik 3 story 3.3)
import { describe, expect, it } from 'vitest'
import { getReturnPath } from '../../src/utils/account/returnPath'

describe('returnPath', () => {
  it('Givet /book?… När adressen kontrolleras Så godkänns den oförändrad', () => {
    const bookPath = '/book?date=2030-01-07&start=9&end=11&room=1'

    expect(getReturnPath(bookPath)).toBe(bookPath)
  })

  it('Givet en annan webbplats När adressen kontrolleras Så avvisas den och Mina bokningar används', () => {
    expect(getReturnPath('https://evil.example')).toBe('/bookings')
    expect(getReturnPath('http://evil.example/book?x=1')).toBe('/bookings')
  })

  it('Givet //evil.example När adressen kontrolleras Så avvisas den', () => {
    expect(getReturnPath('//evil.example')).toBe('/bookings')
    expect(getReturnPath('//evil.example/book?x=1')).toBe('/bookings')
  })

  it('Givet /admin eller en annan egen sida När adressen kontrolleras Så avvisas den', () => {
    expect(getReturnPath('/admin')).toBe('/bookings')
    expect(getReturnPath('/admin/rooms')).toBe('/bookings')
    expect(getReturnPath('/book')).toBe('/bookings')
    expect(getReturnPath('/bookings')).toBe('/bookings')
  })

  it('Givet inget värde eller tomt värde När adressen kontrolleras Så används Mina bokningar', () => {
    expect(getReturnPath(null)).toBe('/bookings')
    expect(getReturnPath('')).toBe('/bookings')
  })
})
