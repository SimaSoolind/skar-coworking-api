// Formuläret Lägg till rum och Ändra rum
import type { ChangeEvent } from 'react'
import * as adminTexts from '../../texts/adminTexts.ts'
import { getRoomTypeText } from '../../texts/roomTexts.ts'
import type { RoomFormData } from '../../types/admin.ts'
import { roomCapacityId, roomNameId, roomTypeId } from '../../utils/admin/roomValidation.ts'
import { AccountSubmitButton } from '../account/AccountSubmitButton.tsx'
import { BookingField } from '../shared/BookingField.tsx'
import { ErrorSummary } from '../shared/ErrorSummary.tsx'
import { FieldError } from '../shared/FieldError.tsx'

type RoomTextFieldProps = {
  id: string
  label: string
  value: string
  type: 'text' | 'number'
  min?: string
  inputMode?: 'numeric'
  hint?: string
  error: string
  isInvalid: boolean
  onChange: (value: string) => void
}

// Ett textfält: etikett, fält, hjälptext och fel.
// aria-describedby kopplar hjälptexten och felet till fältet, så att skärmläsaren läser dem
const RoomTextField = (props: RoomTextFieldProps) => {
  const hintId = props.id + '-hint'
  const errorId = props.id + '-error'
  const describedBy = hintId + ' ' + errorId

  // Skickar den nya texten till useRoomForm
  const changeValue = (event: ChangeEvent<HTMLInputElement>) => {
    props.onChange(event.target.value)
  }

  return (
    <div className="field account-field">
      <label className="field__label" htmlFor={props.id}>
        {props.label}
      </label>
      <input
        className="input"
        id={props.id}
        type={props.type}
        min={props.min}
        inputMode={props.inputMode}
        value={props.value}
        onChange={changeValue}
        aria-invalid={props.isInvalid}
        aria-describedby={describedBy}
      />
      {props.hint && (
        <p className="small-text" id={hintId}>
          {props.hint}
        </p>
      )}
      <FieldError id={errorId} text={props.error} />
    </div>
  )
}

type RoomFormProps = {
  form: RoomFormData
}

// Formuläret: namn, typ och antal personer. Logiken finns i useRoomForm
export const RoomForm = (props: RoomFormProps) => {
  const conferenceText = getRoomTypeText('conference')
  const workspaceText = getRoomTypeText('workspace')

  // Listan Typ av rum
  const chooseThisType = (event: ChangeEvent<HTMLSelectElement>) => {
    props.form.setRoomType(event.target.value)
  }

  return (
    <div className="room-form">
      <button className="btn btn--ghost room-form__back" type="button" onClick={props.form.closeForm}>
        {adminTexts.backToRoomsText}
      </button>
      <form className="surface-card room-form__card" method="post" noValidate onSubmit={props.form.submitForm}>
        <ErrorSummary summary={props.form.summary} />
        <h2 className="admin-section__title" id={adminTexts.roomFormHeadingId} tabIndex={-1}>
          {props.form.title}
        </h2>
        <RoomTextField
          id={roomNameId}
          label={adminTexts.roomNameLabel}
          type="text"
          value={props.form.name}
          error={props.form.nameError}
          isInvalid={props.form.isNameInvalid}
          onChange={props.form.setName}
        />
        <BookingField id={roomTypeId} label={adminTexts.roomTypeLabel} iconPath="/icons/chevron-down.svg" error="">
          <select
            className="input booking-field__input"
            id={roomTypeId}
            value={props.form.roomType}
            onChange={chooseThisType}
          >
            <option value="conference">{conferenceText}</option>
            <option value="workspace">{workspaceText}</option>
          </select>
        </BookingField>
        <RoomTextField
          id={roomCapacityId}
          label={adminTexts.capacityLabel}
          type="number"
          min="1"
          inputMode="numeric"
          value={props.form.capacity}
          hint={adminTexts.capacityHint}
          error={props.form.capacityError}
          isInvalid={props.form.isCapacityInvalid}
          onChange={props.form.setCapacity}
        />
        <div className="room-form__buttons">
          <AccountSubmitButton text={props.form.buttonText} isSending={props.form.isSending} />
          <button className="btn btn--secondary" type="button" onClick={props.form.closeForm}>
            {adminTexts.cancelText}
          </button>
        </div>
      </form>
    </div>
  )
}
