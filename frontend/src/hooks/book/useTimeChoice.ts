// Steg 1 i bokningen: dag och tid
import { useState } from 'react'
import { getTimelineLabel } from '../../texts/bookingTexts.ts'
import { getErrorCountText } from '../../texts/commonTexts.ts'
import type { BookingChoice, ChoiceErrors } from '../../types/booking-flow.ts'
import {
  getChoiceErrorLines,
  getChoiceErrors,
  getChoiceText,
  getDayText,
  getDefaultChoice,
  getHourSlots,
  noChoiceErrors,
} from '../../utils/shared/bookingFlowTime.ts'
import { useErrorSummary } from '../shared/useErrorSummary.ts'

// Dagen och timmarna du väljer. savedChoice kommer från adressen. null = förvalet
export const useTimeChoice = (savedChoice: BookingChoice | null) => {
  const summary = useErrorSummary()
  let startChoice = getDefaultChoice(new Date())
  if (savedChoice !== null) {
    startChoice = savedChoice
  }
  const [choice, setChoice] = useState<BookingChoice>(startChoice)
  const [isPickingEnd, setIsPickingEnd] = useState(false)
  const [choiceErrors, setChoiceErrors] = useState<ChoiceErrors>(noChoiceErrors)

  // Ett nytt datum. Timmarna är kvar
  const chooseDate = (newDate: string) => {
    setChoice({ date: newDate, startHour: choice.startHour, endHour: choice.endHour })
  }

  // Listan Från. Värdet kommer som text, till exempel "9"
  const chooseStartHour = (newHour: string) => {
    const startHour = Number(newHour)
    setChoice({ date: choice.date, startHour, endHour: choice.endHour })
  }

  // Listan Till. Värdet kommer som text, till exempel "11"
  const chooseEndHour = (newHour: string) => {
    const endHour = Number(newHour)
    setChoice({ date: choice.date, startHour: choice.startHour, endHour })
  }

  // Tidslinjen: första klicket = start, andra klicket = sista timmen. En timme som har varit gör ingenting
  const chooseHour = (hour: number, isPassed: boolean) => {
    if (isPassed) {
      return
    }
    const isAfterStart = hour >= choice.startHour
    if (isPickingEnd && isAfterStart) {
      setChoice({ date: choice.date, startHour: choice.startHour, endHour: hour + 1 })
      setIsPickingEnd(false)
    } else {
      setChoice({ date: choice.date, startHour: hour, endHour: hour + 1 })
      setIsPickingEnd(true)
    }
  }

  // Kontrollerar valet. Sant = allt är rätt. Fel: felrutan överst visas och får fokus
  const checkChoice = () => {
    const errors = getChoiceErrors(choice, new Date())
    setChoiceErrors(errors)
    const lines = getChoiceErrorLines(errors)
    const hasErrors = lines.length > 0
    if (hasErrors) {
      const title = getErrorCountText(lines.length)
      summary.showSummary({ title, lines, detail: '', isAlert: false })
      return false
    }
    summary.clearSummary()
    return true
  }

  // Boka ett till: nytt förval
  const startOver = () => {
    const defaultChoice = getDefaultChoice(new Date())
    setChoice(defaultChoice)
    setIsPickingEnd(false)
  }

  const isDateInvalid = choiceErrors.date !== ''
  const choiceText = getChoiceText(choice)
  const hourSlots = getHourSlots(choice, new Date())
  const dayText = getDayText(choice.date)
  const timelineLabel = getTimelineLabel(dayText)

  return {
    choice,
    choiceErrors,
    isDateInvalid,
    choiceText,
    hourSlots,
    timelineLabel,
    summary,
    chooseDate,
    chooseStartHour,
    chooseEndHour,
    chooseHour,
    checkChoice,
    startOver,
  }
}
