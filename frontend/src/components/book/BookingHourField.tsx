// Listan Från eller Till i steg 1
import type { ChangeEvent } from 'react'
import type { HourOption } from '../../types/booking-flow.ts'
import { BookingField } from '../shared/BookingField.tsx'

type BookingHourFieldProps = {
  id: string
  label: string
  value: number
  options: HourOption[]
  error: string
  onChoose: (hour: string) => void
}

// En lista med timmar. aria-describedby kopplar feltexten till listan, så att skärmläsaren läser den
export const BookingHourField = (props: BookingHourFieldProps) => {
  const isInvalid = props.error !== ''
  const errorId = props.id + '-error'

  // Timmen kommer som text, till exempel "9"
  const chooseThisHour = (event: ChangeEvent<HTMLSelectElement>) => {
    props.onChoose(event.target.value)
  }

  return (
    <BookingField id={props.id} label={props.label} iconPath="/icons/chevron-down.svg" error={props.error}>
      <select
        className="input booking-field__input"
        id={props.id}
        value={props.value}
        aria-invalid={isInvalid}
        aria-describedby={errorId}
        onChange={chooseThisHour}
      >
        {props.options.map((option) => (
          <option key={option.hour} value={option.hour}>
            {option.text}
          </option>
        ))}
      </select>
    </BookingField>
  )
}
