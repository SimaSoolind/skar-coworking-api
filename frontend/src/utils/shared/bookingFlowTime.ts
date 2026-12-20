// Tiderna i bokningen: öppettider, timmarna och kontrollen i steg 1
import * as bookingTexts from '../../texts/bookingTexts.ts'
import type { SummaryLine } from '../../types/account-form.ts'
import type { BookingChoice, ChoiceErrors, HourOption, HourSlot } from '../../types/booking-flow.ts'
import { toIsoTime, toLocalInputTime } from './bookingTime.ts'

// Öppet 07:00–19:00 alla dagar
export const openingHour = 7
export const closingHour = 19

// Inga fel: alla tre fälten har tom feltext
export const noChoiceErrors: ChoiceErrors = { date: '', startHour: '', endHour: '' }

// 9 blir "09:00". padStart lägger till en nolla framför när talet bara har en siffra
export const getHourText = (hour: number) => {
  const hourText = String(hour).padStart(2, '0')
  return hourText + ':00'
}

// Ett datum som text, till exempel "2026-12-20", i din egen tidszon. getMonth börjar på 0, därför + 1
export const toDateText = (time: Date) => {
  const year = String(time.getFullYear())
  const month = String(time.getMonth() + 1).padStart(2, '0')
  const day = String(time.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

// "2026-12-20" ja, "2026-13-45" och "" nej.
// Varför: new Date byter tyst 2026-02-30 till 2 mars. Samma text tillbaka = riktig dag
export const isRealDate = (date: string) => {
  const time = new Date(date + 'T12:00')
  // Ett trasigt datum ger NaN (inget tal)
  const isInvalidDate = Number.isNaN(time.getTime())
  if (isInvalidDate) {
    return false
  }
  const dateText = toDateText(time)
  return dateText === date
}

// "2026-11-16" blir "mån 16 nov". Klockan 12 så att sommartid inte byter dag
export const getDayText = (date: string) => {
  const isDateOk = isRealDate(date)
  if (!isDateOk) {
    return ''
  }
  const noon = new Date(date + 'T12:00')
  const dayText = noon.toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' })
  return dayText.replaceAll('.', '')
}

// Valet som text: "mån 16 nov, 09:00–11:00"
export const getChoiceText = (choice: BookingChoice) => {
  const dayText = getDayText(choice.date)
  const startText = getHourText(choice.startHour)
  const endText = getHourText(choice.endHour)
  return dayText + ', ' + startText + '–' + endText
}

// En bokning från servern som text: "mån 16 nov, 09:00–11:00"
// "2026-11-16T09:00": tecken 0–10 är dagen, tecken 11–16 är klockan
export const getBookingTimeText = (startTime: string, endTime: string) => {
  const localStart = toLocalInputTime(startTime)
  const localEnd = toLocalInputTime(endTime)
  const date = localStart.slice(0, 10)
  const startClock = localStart.slice(11, 16)
  const endClock = localEnd.slice(11, 16)
  const dayText = getDayText(date)
  return dayText + ', ' + startClock + '–' + endClock
}

// Dag och timme blir ISO-tid med Z, som servern vill ha. "2026-12-20" och 9 blir "2026-12-20T08:00:00.000Z"
export const toChoiceIsoTime = (date: string, hour: number) => {
  const localTime = date + 'T' + getHourText(hour)
  return toIsoTime(localTime)
}

// Sant när timmen redan har börjat
export const isPassedHour = (date: string, hour: number, now: Date) => {
  const localTime = date + 'T' + getHourText(hour)
  const startOfHour = new Date(localTime)
  return startOfHour < now
}

// Förvalet: nästa hela timme, i två timmar, men tidigast 09:00.
// För sent i dag: i morgon 09:00–11:00
export const getDefaultChoice = (now: Date): BookingChoice => {
  let startHour = now.getHours() + 1
  if (startHour < 9) {
    startHour = 9
  }
  const lastStartHour = closingHour - 2
  if (startHour > lastStartHour) {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    const tomorrowText = toDateText(tomorrow)
    return { date: tomorrowText, startHour: 9, endHour: 11 }
  }
  const todayText = toDateText(now)
  return { date: todayText, startHour, endHour: startHour + 2 }
}

// Valen i listan Från: 07:00–18:00
export const startHourOptions: HourOption[] = []
for (let hour = openingHour; hour < closingHour; hour++) {
  const text = getHourText(hour)
  startHourOptions.push({ hour, text })
}

// Valen i listan Till: 08:00–19:00
export const endHourOptions: HourOption[] = []
for (let hour = openingHour + 1; hour <= closingHour; hour++) {
  const text = getHourText(hour)
  endHourOptions.push({ hour, text })
}

// En knapp per timme 07–18. Vald = timmen ligger mellan start och slut
export const getHourSlots = (choice: BookingChoice, now: Date): HourSlot[] => {
  return startHourOptions.map((option) => {
    const isAfterStart = option.hour >= choice.startHour
    const isBeforeEnd = option.hour < choice.endHour
    const isChosen = isAfterStart && isBeforeEnd
    const isPassed = isPassedHour(choice.date, option.hour, now)
    return { hour: option.hour, timeText: option.text, isPassed, isChosen }
  })
}

// Kontrollen i steg 1: riktig dag, en tid som inte har varit och slut efter start.
// Servern kontrollerar igen i createBooking (src/controllers/booking-controller.ts)
export const getChoiceErrors = (choice: BookingChoice, now: Date): ChoiceErrors => {
  const errors: ChoiceErrors = { date: '', startHour: '', endHour: '' }
  const isDateOk = isRealDate(choice.date)
  if (!isDateOk) {
    errors.date = bookingTexts.emptyDateText
  } else if (isPassedHour(choice.date, choice.startHour, now)) {
    errors.startHour = bookingTexts.passedTimeText
  }
  const isEndBeforeStart = choice.endHour <= choice.startHour
  if (isEndBeforeStart) {
    errors.endHour = bookingTexts.endBeforeStartText
  }
  return errors
}

// Raderna i felrutan: bara fälten som har fel
export const getChoiceErrorLines = (errors: ChoiceErrors): SummaryLine[] => {
  const allLines = [
    { fieldId: 'booking-date', text: errors.date },
    { fieldId: 'start-hour', text: errors.startHour },
    { fieldId: 'end-hour', text: errors.endHour },
  ]
  return allLines.filter((line) => line.text !== '')
}
