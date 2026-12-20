// Steg 3 i bokningen: Bekräfta
import { Link } from 'react-router'
import * as bookingTexts from '../../texts/bookingTexts.ts'
import { getRoomImagePath } from '../../texts/roomTexts.ts'
import { BookingErrorNotice } from '../shared/BookingErrorNotice.tsx'
import { BookingInfoNotice } from '../shared/BookingInfoNotice.tsx'

type BookingConfirmStepProps = {
  roomId: number
  summaryText: string
  detailText: string
  isLoggedIn: boolean
  isNotLoggedIn: boolean
  isLoggedOut: boolean
  hasConflict: boolean
  hasProblem: boolean
  problemTitle: string
  problemText: string
  canConfirm: boolean
  isSending: boolean
  confirmText: string
  loginPath: string
  onConfirm: () => void
  onChangeRoom: () => void
  onChangeTime: () => void
}

// Steg 3: rummet och tiden du valt, och rätt knappar.
// Felrutan visar serverns text (createBooking i src/controllers/booking-controller.ts)
export const BookingConfirmStep = (props: BookingConfirmStepProps) => {
  const hasNoConflict = !props.hasConflict
  const changeButtonClass = bookingTexts.getChangeButtonClass(props.isLoggedIn)
  const imagePath = getRoomImagePath(props.roomId)

  return (
    <section className="booking-step-content booking-narrow" aria-labelledby={bookingTexts.stepHeadingId}>
      <h2 className="booking-card__title" id={bookingTexts.stepHeadingId} tabIndex={-1}>
        {bookingTexts.confirmTitle}
      </h2>
      {/* Inte inloggad: en ruta och knapparna Logga in och Skapa konto */}
      {props.isNotLoggedIn && (
        <BookingInfoNotice title={bookingTexts.notLoggedInTitle} text={bookingTexts.notLoggedInText} role="status" />
      )}
      {props.hasProblem && (
        <BookingErrorNotice id={bookingTexts.bookingAlertId} title={props.problemTitle} text={props.problemText} />
      )}
      {hasNoConflict && (
        <div className="surface-card booking-summary">
          <img className="booking-summary__image" src={imagePath} alt="" />
          <div className="booking-summary__text">
            <p className="booking-summary__title">{props.summaryText}</p>
            <p className="small-text">{props.detailText}</p>
          </div>
        </div>
      )}
      <div className="booking-actions">
        {props.canConfirm && (
          <button
            className="btn booking-confirm"
            type="button"
            aria-busy={props.isSending}
            disabled={props.isSending}
            onClick={props.onConfirm}
          >
            <span>{props.confirmText}</span>
          </button>
        )}
        {props.isNotLoggedIn && (
          <>
            <Link className="btn" to={props.loginPath}>
              {bookingTexts.loginText}
            </Link>
            <Link className="btn btn--secondary" to="/register">
              {bookingTexts.registerText}
            </Link>
          </>
        )}
        {props.isLoggedOut && (
          <Link className="btn" to={props.loginPath}>
            {bookingTexts.loginAgainText}
          </Link>
        )}
        {/* Krock (409): rummet är redan bokat. Välj ett annat rum eller en annan tid */}
        {props.hasConflict && (
          <>
            <button className="btn btn--secondary" type="button" onClick={props.onChangeRoom}>
              {bookingTexts.otherRoomText}
            </button>
            <button className="btn btn--ghost" type="button" onClick={props.onChangeTime}>
              {bookingTexts.changeTimeText}
            </button>
          </>
        )}
        {hasNoConflict && (
          <button className={changeButtonClass} type="button" onClick={props.onChangeTime}>
            {bookingTexts.changeText}
          </button>
        )}
      </div>
    </section>
  )
}
