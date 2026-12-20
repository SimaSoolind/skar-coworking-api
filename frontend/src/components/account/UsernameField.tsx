// Fältet Användarnamn
import type { ChangeEvent } from 'react'
import { FieldError } from '../shared/FieldError.tsx'

type UsernameFieldProps = {
  value: string
  onChange: (username: string) => void
  errorText: string
  isInvalid: boolean
}

// Etiketten, fältet och felet under
export const UsernameField = (props: UsernameFieldProps) => {
  // Skickar den nya texten till hooken
  const changeValue = (event: ChangeEvent<HTMLInputElement>) => {
    props.onChange(event.target.value)
  }

  return (
    <div className="field account-field">
      <label className="field__label" htmlFor="username">
        Användarnamn
      </label>
      <input
        className="input"
        id="username"
        name="username"
        autoComplete="username"
        value={props.value}
        onChange={changeValue}
        aria-invalid={props.isInvalid}
        aria-describedby="username-error"
      />
      <FieldError id="username-error" text={props.errorText} />
    </div>
  )
}
