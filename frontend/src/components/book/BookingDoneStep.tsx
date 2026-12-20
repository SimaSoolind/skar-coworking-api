// Steg 4 i bokningen: kvittot
import { Link } from 'react-router'
import * as bookingTexts from '../../texts/bookingTexts.ts'

type BookingDoneStepProps = {
  receiptText: string
  onBookAnother: () => void
}

// Kvittot visar serverns svar. role="status": skärmläsaren läser upp det
export const BookingDoneStep = (props: BookingDoneStepProps) => {
  return (
    <section
      className="surface-card booking-card booking-narrow booking-done"
      role="status"
      aria-labelledby={bookingTexts.stepHeadingId}
    >
      <span className="booking-done__icon">
        <img src="/icons/check-large-success.svg" alt="" width="24" height="24" />
      </span>
      <h2 className="booking-card__title" id={bookingTexts.stepHeadingId} tabIndex={-1}>
        {bookingTexts.doneTitle}
      </h2>
      <p className="booking-done__text">{bookingTexts.doneText}</p>
      <p className="small-title booking-done__receipt">{props.receiptText}</p>
      <div className="booking-actions">
        <Link className="btn" to="/bookings">
          {bookingTexts.showMyBookingsText}
        </Link>
        <button className="btn btn--secondary" type="button" onClick={props.onBookAnother}>
          {bookingTexts.bookAnotherText}
        </button>
      </div>
    </section>
  )
}
