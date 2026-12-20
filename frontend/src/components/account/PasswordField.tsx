// Fältet Lösenord, med knappen Visa lösenord
import type { ChangeEvent, ReactNode } from 'react'
import type { PasswordVisibility } from '../../types/account-form.ts'
import { FieldError } from '../shared/FieldError.tsx'

type PasswordFieldProps = {
  value: string
  onChange: (password: string) => void
  autoComplete: 'current-password' | 'new-password'
  errorText: string
  isInvalid: boolean
  passwordVisibility: PasswordVisibility
  hintText?: string
  children?: ReactNode
}

// Etiketten och Visa-knappen på samma rad. Under: fältet, hjälptexten, felet och styrkan (children)
export const PasswordField = (props: PasswordFieldProps) => {
  // Skickar det nya lösenordet till hooken
  const changeValue = (event: ChangeEvent<HTMLInputElement>) => {
    props.onChange(event.target.value)
  }

  return (
    <div className="field account-field">
      <div className="account-field__label-row">
        <label className="field__label" htmlFor="password">
          Lösenord
        </label>
        <button
          className="btn btn--ghost account-field__toggle"
          type="button"
          aria-pressed={props.passwordVisibility.isVisible}
          aria-controls="password"
          onClick={props.passwordVisibility.togglePassword}
        >
          {props.passwordVisibility.buttonText}
        </button>
      </div>
      <input
        className="input"
        id="password"
        name="password"
        type={props.passwordVisibility.inputType}
        autoComplete={props.autoComplete}
        value={props.value}
        onChange={changeValue}
        aria-invalid={props.isInvalid}
        aria-describedby="password-error password-hint"
      />
      {/* Hjälptexten finns bara på Skapa konto */}
      {props.hintText && (
        <p className="field__hint" id="password-hint">
          {props.hintText}
        </p>
      )}
      <FieldError id="password-error" text={props.errorText} />
      {props.children}
    </div>
  )
}
