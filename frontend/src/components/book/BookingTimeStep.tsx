// Steg 1 i bokningen: dag och tid
import type { ChangeEvent, KeyboardEvent, MouseEvent, SubmitEvent } from 'react'
import * as bookingTexts from '../../texts/bookingTexts.ts'
import type { ErrorSummaryState } from '../../types/account-form.ts'
import type { BookingChoice, ChoiceErrors, HourSlot } from '../../types/booking-flow.ts'
import { endHourOptions, startHourOptions } from '../../utils/shared/bookingFlowTime.ts'
import { BookingField } from '../shared/BookingField.tsx'
import { BookingHourField } from './BookingHourField.tsx'
import { ErrorSummary } from '../shared/ErrorSummary.tsx'

// Tidslinjen med tangenterna: höger pil = nästa timme, vänster pil = förra timmen
const moveTimelineFocus = (event: KeyboardEvent<HTMLDivElement>) => {
  let step = 0
  if (event.key === 'ArrowRight') {
    step = 1
  }
  if (event.key === 'ArrowLeft') {
    step = -1
  }
  if (step === 0) {
    return
  }
  event.preventDefault()
  // Letar upp knappen som har fokus nu
  const hourButtons = event.currentTarget.querySelectorAll('button')
  let focusedIndex = -1
  for (let index = 0; index < hourButtons.length; index++) {
    if (hourButtons[index] === document.activeElement) {
      focusedIndex = index
    }
  }
  // Ingen knapp utanför kanten (null): fokus stannar där det är
  const nextButton = hourButtons.item(focusedIndex + step)
  if (nextButton !== null) {
    nextButton.focus()
  }
}

type HourButtonProps = {
  slot: HourSlot
  onChoose: (hour: number, isPassed: boolean) => void
}

// En timme i tidslinjen. Vald timme har en bock, en timme som har varit har en klocka
const HourButton = (props: HourButtonProps) => {
  const chooseThisHour = () => {
    props.onChoose(props.slot.hour, props.slot.isPassed)
  }

  return (
    <button
      className="hour-button"
      type="button"
      aria-pressed={props.slot.isChosen}
      aria-disabled={props.slot.isPassed}
      onClick={chooseThisHour}
    >
      <span>{props.slot.timeText}</span>
      {props.slot.isChosen && <img src="/icons/check-dark.svg" alt="" width="16" height="16" />}
      {props.slot.isPassed && <img src="/icons/clock.svg" alt="" width="16" height="16" />}
    </button>
  )
}

type BookingTimeStepProps = {
  choice: BookingChoice
  errors: ChoiceErrors
  isDateInvalid: boolean
  hourSlots: HourSlot[]
  timelineLabel: string
  summary: ErrorSummaryState
  onChooseDate: (date: string) => void
  onChooseStartHour: (hour: string) => void
  onChooseEndHour: (hour: string) => void
  onChooseHour: (hour: number, isPassed: boolean) => void
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void
}

// Steg 1: datum, Från, Till och tidslinjen. Kontrollen görs i useTimeChoice
export const BookingTimeStep = (props: BookingTimeStepProps) => {
  // Skickar det nya datumet till useTimeChoice
  const chooseThisDate = (event: ChangeEvent<HTMLInputElement>) => {
    props.onChooseDate(event.target.value)
  }

  // Klick i datumfältet öppnar kalendern. Äldre webbläsare saknar showPicker
  const openCalendar = (event: MouseEvent<HTMLInputElement>) => {
    const dateInput = event.currentTarget
    const hasCalendar = typeof dateInput.showPicker === 'function'
    if (hasCalendar) {
      dateInput.showPicker()
    }
  }

  return (
    <form className="surface-card booking-card booking-narrow" method="post" noValidate onSubmit={props.onSubmit}>
      <ErrorSummary summary={props.summary} />
      <h2 className="booking-card__title" id={bookingTexts.stepHeadingId} tabIndex={-1}>
        {bookingTexts.timeStepTitle}
      </h2>
      <div className="booking-time-fields">
        <div className="booking-time-fields__date">
          <BookingField
            id="booking-date"
            label={bookingTexts.dateLabel}
            iconPath="/icons/calendar.svg"
            error={props.errors.date}
          >
            <input
              className="input booking-field__input"
              id="booking-date"
              type="date"
              value={props.choice.date}
              aria-invalid={props.isDateInvalid}
              aria-describedby="booking-date-error"
              onChange={chooseThisDate}
              onClick={openCalendar}
            />
          </BookingField>
        </div>
        <BookingHourField
          id="start-hour"
          label={bookingTexts.startHourLabel}
          value={props.choice.startHour}
          options={startHourOptions}
          error={props.errors.startHour}
          onChoose={props.onChooseStartHour}
        />
        <BookingHourField
          id="end-hour"
          label={bookingTexts.endHourLabel}
          value={props.choice.endHour}
          options={endHourOptions}
          error={props.errors.endHour}
          onChoose={props.onChooseEndHour}
        />
      </div>
      <div className="booking-timeline">
        <p className="small-title">{bookingTexts.timelineTitle}</p>
        <p className="small-text" id="timeline-help">
          {bookingTexts.timelineHelp}
        </p>
        {/* Piltangenterna flyttar mellan timmarna */}
        <div
          className="booking-timeline__hours"
          role="group"
          aria-label={props.timelineLabel}
          aria-describedby="timeline-help"
          onKeyDown={moveTimelineFocus}
        >
          {props.hourSlots.map((slot) => (
            <HourButton key={slot.hour} slot={slot} onChoose={props.onChooseHour} />
          ))}
        </div>
        <p className="small-text">{bookingTexts.openingHoursText}</p>
      </div>
      <button className="btn booking-submit" type="submit">
        {bookingTexts.showRoomsText}
      </button>
    </form>
  )
}
