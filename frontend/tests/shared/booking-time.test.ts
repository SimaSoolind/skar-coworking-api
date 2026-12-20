// Tester för utils/shared/bookingTime.ts: omvandling mellan lokal tid i formuläret och ISO-tid
import { describe, expect, it } from 'vitest'
import { toIsoTime, toLocalInputTime } from '../../src/utils/shared/bookingTime'

const localTime = '2026-12-20T09:00'

describe('bookingTime', () => {
  it('kriterium 5: toIsoTime ger tom text när fältet är tomt', () => {
    expect(toIsoTime('')).toBe('')
  })

  it('kriterium 6: toIsoTime ger ISO-tid som slutar med Z', () => {
    const isoTime = toIsoTime(localTime)

    expect(isoTime).toBe(new Date(localTime).toISOString())
    expect(isoTime.endsWith('Z')).toBe(true)
  })

  it('kriterium 7: toLocalInputTime ger tillbaka samma lokala tid som skickades in', () => {
    expect(toLocalInputTime(toIsoTime(localTime))).toBe(localTime)
  })
})
