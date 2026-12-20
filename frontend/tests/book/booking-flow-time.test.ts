// Tester för utils/shared/bookingFlowTime.ts: öppettider, förval, passerade timmar och valet i adressen (Epik 3, story 3.1)
import { describe, expect, it } from 'vitest'
import {
  closingHour,
  endHourOptions,
  getBookingTimeText,
  getChoiceErrors,
  getChoiceText,
  getDayText,
  getDefaultChoice,
  getHourSlots,
  getHourText,
  isPassedHour,
  openingHour,
  startHourOptions,
  toChoiceIsoTime,
} from '../../src/utils/shared/bookingFlowTime'
import { getChoicePath, readChoiceFromSearch, readRoomIdFromSearch } from '../../src/utils/shared/bookingSearch'
import { emptyDateText, endBeforeStartText, passedTimeText } from '../../src/texts/bookingTexts'

const mondayChoice = { date: '2030-01-07', startHour: 9, endHour: 11 }

describe('bookingFlowTime: öppettider och texter', () => {
  it('Givet öppettiderna När listorna byggs Så är Från 07–18 och Till 08–19', () => {
    expect(openingHour).toBe(7)
    expect(closingHour).toBe(19)
    expect(startHourOptions).toHaveLength(12)
    expect(startHourOptions[0].text).toBe('07:00')
    expect(startHourOptions[11].text).toBe('18:00')
    expect(endHourOptions).toHaveLength(12)
    expect(endHourOptions[0].text).toBe('08:00')
    expect(endHourOptions[11].text).toBe('19:00')
  })

  it('Givet en timme När den blir text Så har den två siffror och :00', () => {
    expect(getHourText(9)).toBe('09:00')
    expect(getHourText(18)).toBe('18:00')
  })

  it('Givet ett val När det blir text Så står dag, start och slut', () => {
    expect(getDayText('2030-01-07')).toBe('mån 7 jan')
    expect(getChoiceText(mondayChoice)).toBe('mån 7 jan, 09:00–11:00')
  })

  it('Givet en tid från backend När den blir text Så blir den lokal tid i samma form som valet', () => {
    const startTime = toChoiceIsoTime('2030-01-07', 9)
    const endTime = toChoiceIsoTime('2030-01-07', 11)

    expect(getBookingTimeText(startTime, endTime)).toBe('mån 7 jan, 09:00–11:00')
  })

  it('Givet dag och timme När tiden görs om till ISO Så slutar den på Z och är rätt ögonblick', () => {
    const isoTime = toChoiceIsoTime('2030-01-07', 9)

    expect(isoTime.endsWith('Z')).toBe(true)
    expect(isoTime).toBe(new Date(2030, 0, 7, 9, 0).toISOString())
  })
})

describe('bookingFlowTime: förval och passerade timmar', () => {
  it('Givet klockan 10:30 När förvalet räknas Så är det nästa hela timme i två timmar', () => {
    const choice = getDefaultChoice(new Date(2030, 0, 7, 10, 30))

    expect(choice).toEqual({ date: '2030-01-07', startHour: 11, endHour: 13 })
  })

  it('Givet klockan 06:00 När förvalet räknas Så börjar det tidigast 09:00', () => {
    const choice = getDefaultChoice(new Date(2030, 0, 7, 6, 0))

    expect(choice).toEqual({ date: '2030-01-07', startHour: 9, endHour: 11 })
  })

  it('Givet klockan 16:00 När förvalet räknas Så är sista möjliga val i dag 17–19', () => {
    const choice = getDefaultChoice(new Date(2030, 0, 7, 16, 0))

    expect(choice).toEqual({ date: '2030-01-07', startHour: 17, endHour: 19 })
  })

  it('Givet klockan 17:00 När förvalet räknas Så blir det i morgon 09–11', () => {
    const choice = getDefaultChoice(new Date(2030, 0, 7, 17, 0))

    expect(choice).toEqual({ date: '2030-01-08', startHour: 9, endHour: 11 })
  })

  it('Givet klockan 10:30 När passerade timmar kontrolleras Så har 10 passerat och 11 inte', () => {
    const now = new Date(2030, 0, 7, 10, 30)

    expect(isPassedHour('2030-01-07', 10, now)).toBe(true)
    expect(isPassedHour('2030-01-07', 11, now)).toBe(false)
    expect(isPassedHour('2030-01-08', 7, now)).toBe(false)
    expect(isPassedHour('2030-01-06', 18, now)).toBe(true)
  })

  it('Givet valet 09–11 När tidslinjen byggs Så finns 12 knappar och timmarna 09 och 10 är valda', () => {
    const now = new Date(2030, 0, 7, 10, 30)

    const slots = getHourSlots(mondayChoice, now)

    expect(slots).toHaveLength(12)
    const chosenTexts = slots.filter((slot) => slot.isChosen).map((slot) => slot.timeText)
    expect(chosenTexts).toEqual(['09:00', '10:00'])
    const passedTexts = slots.filter((slot) => slot.isPassed).map((slot) => slot.timeText)
    expect(passedTexts).toEqual(['07:00', '08:00', '09:00', '10:00'])
  })
})

describe('bookingFlowTime: kontroll av valet', () => {
  const now = new Date(2030, 0, 7, 10, 30)

  it('Givet ett rätt val i framtiden När det kontrolleras Så finns inga fel', () => {
    const errors = getChoiceErrors({ date: '2030-01-08', startHour: 9, endHour: 11 }, now)

    expect(errors).toEqual({ date: '', startHour: '', endHour: '' })
  })

  it('Givet ett tomt datum När det kontrolleras Så står Välj ett datum vid datumet', () => {
    const errors = getChoiceErrors({ date: '', startHour: 9, endHour: 11 }, now)

    expect(errors.date).toBe(emptyDateText)
    expect(errors.date).toBe('Välj ett datum.')
  })

  it('Givet en starttid som har passerat När det kontrolleras Så står felet vid Från', () => {
    const errors = getChoiceErrors({ date: '2030-01-07', startHour: 9, endHour: 11 }, now)

    expect(errors.startHour).toBe(passedTimeText)
    expect(errors.startHour).toBe('Du kan inte boka en tid som redan har passerat.')
    expect(errors.endHour).toBe('')
  })

  it('Givet en sluttid som inte är efter starten När det kontrolleras Så står felet vid Till', () => {
    const sameHour = getChoiceErrors({ date: '2030-01-08', startHour: 11, endHour: 11 }, now)
    const earlierHour = getChoiceErrors({ date: '2030-01-08', startHour: 11, endHour: 9 }, now)

    expect(sameHour.endHour).toBe(endBeforeStartText)
    expect(earlierHour.endHour).toBe('Sluttiden måste vara efter starttiden.')
  })
})

describe('bookingFlowTime: valet i adressen', () => {
  it('Givet en hel adress När valet läses Så får man datum, start och slut', () => {
    const search = new URLSearchParams('date=2030-01-07&start=9&end=11&room=1')

    expect(readChoiceFromSearch(search)).toEqual(mondayChoice)
  })

  it('Givet trasiga värden När valet läses Så blir svaret null', () => {
    const brokenSearches = [
      '',
      'start=9&end=11',
      'date=2030-1-7&start=9&end=11',
      'date=idag&start=9&end=11',
      'date=2030-01-07&start=abc&end=11',
      'date=2030-01-07&start=9&end=abc',
      'date=2030-01-07&start=9',
      'date=2030-01-07&start=6&end=11',
      'date=2030-01-07&start=19&end=19',
      'date=2030-01-07&start=9&end=20',
      'date=2030-01-07&start=11&end=9',
      'date=2030-01-07&start=9&end=9',
      'date=2030-01-07&start=9.5&end=11',
    ]

    brokenSearches.forEach((brokenSearch) => {
      expect(readChoiceFromSearch(new URLSearchParams(brokenSearch))).toBeNull()
    })
  })

  it('Givet ?room=3 När rum-id läses Så blir det talet 3', () => {
    expect(readRoomIdFromSearch(new URLSearchParams('room=3'))).toBe(3)
  })

  it('Givet ?room=abc eller andra trasiga värden När rum-id läses Så blir det 0', () => {
    const brokenSearches = ['room=abc', 'room=', 'room=0', 'room=-1', 'room=1.5', 'room=1e1x', '']

    brokenSearches.forEach((brokenSearch) => {
      expect(readRoomIdFromSearch(new URLSearchParams(brokenSearch))).toBe(0)
    })
  })

  it('Givet ett val och ett rum När adressen byggs Så kan den läsas tillbaka till samma val', () => {
    const path = getChoicePath(mondayChoice, 1)

    expect(path).toBe('/book?date=2030-01-07&start=9&end=11&room=1')
    const search = new URLSearchParams(path.split('?')[1])
    expect(readChoiceFromSearch(search)).toEqual(mondayChoice)
    expect(readRoomIdFromSearch(search)).toBe(1)
  })
})
