// Stegen överst i bokningen: 1 Dag och tid, 2 Rum, 3 Bekräfta
import * as bookingTexts from '../../texts/bookingTexts.ts'
import type { StepItem } from '../../types/booking-flow.ts'

type BookingStepProps = {
  step: StepItem
}

// Ett steg: siffra eller bock, och namnet. Skärmläsaren hör "(klar)"
const BookingStep = (props: BookingStepProps) => {
  const isDone = props.step.status === 'done'
  const isNotDone = !isDone
  // aria-current="step" säger till skärmläsaren vilket steg du är på
  let ariaCurrent: 'step' | undefined = undefined
  if (props.step.status === 'current') {
    ariaCurrent = 'step'
  }

  return (
    <li className="booking-step" data-status={props.step.status} aria-current={ariaCurrent}>
      <span className="booking-step__circle" aria-hidden="true">
        {isDone && <img src="/icons/check-small-success.svg" alt="" width="16" height="16" />}
        {isNotDone && props.step.number}
      </span>
      <span className="booking-step__label">
        {props.step.label}
        {isDone && <span className="visually-hidden">{bookingTexts.stepDoneText}</span>}
      </span>
    </li>
  )
}

type BookingStepsProps = {
  steps: StepItem[]
  progressText: string
}

// Texten "Steg 1 av 3" är bara för ögat. Skärmläsaren läser listan
export const BookingSteps = (props: BookingStepsProps) => {
  return (
    <div className="booking-steps">
      <p className="small-title booking-steps__progress" aria-hidden="true">
        {props.progressText}
      </p>
      <ol className="booking-steps__list" aria-label={bookingTexts.bookingStepsLabel}>
        {props.steps.map((step) => (
          <BookingStep key={step.number} step={step} />
        ))}
      </ol>
    </div>
  )
}
