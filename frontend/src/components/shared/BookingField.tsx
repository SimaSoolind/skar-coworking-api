// Ett fält i steg 1: etikett, ikon och feltext
import type { ReactNode } from 'react'
import { FieldError } from './FieldError.tsx'

type BookingFieldProps = {
  id: string
  label: string
  iconPath: string
  error: string
  children: ReactNode
}

// children = själva fältet. Ikonen är bara för ögat
export const BookingField = (props: BookingFieldProps) => {
  const errorId = props.id + '-error'

  return (
    <div className="field booking-field">
      <label className="field__label" htmlFor={props.id}>
        {props.label}
      </label>
      <div className="booking-field__control">
        {props.children}
        <img className="booking-field__icon" src={props.iconPath} alt="" width="16" height="16" />
      </div>
      <FieldError id={errorId} text={props.error} />
    </div>
  )
}
