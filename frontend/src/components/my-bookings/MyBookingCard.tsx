// Ett kort på sidan Mina bokningar
import { Link } from 'react-router'
import * as myBookingsTexts from '../../texts/myBookingsTexts.ts'
import { getRoomImagePath } from '../../texts/roomTexts.ts'
import type { BookingCardItem } from '../../types/my-bookings.ts'

type MyBookingCardProps = {
  card: BookingCardItem
  onCancel: (card: BookingCardItem) => void
}

// Bild, rum, tid och knapparna Ändra tid och Avboka. Tidigare bokningar har inga knappar
export const MyBookingCard = (props: MyBookingCardProps) => {
  const isPast = !props.card.canChange
  const imagePath = getRoomImagePath(props.card.roomId)

  const cancelThisBooking = () => {
    props.onCancel(props.card)
  }

  return (
    <li className="surface-card my-booking" data-ongoing={props.card.isOngoing} data-past={isPast}>
      <div className="my-booking__top">
        <img className="my-booking__image" src={imagePath} alt="" />
        <div className="my-booking__info">
          {props.card.isOngoing && (
            <p className="my-booking__badge">
              <img src="/icons/clock-accent.svg" alt="" width="16" height="16" />
              {myBookingsTexts.ongoingText}
            </p>
          )}
          <h2 className="my-booking__room">{props.card.roomName}</h2>
          <p className="my-booking__time">{props.card.timeText}</p>
          <p className="small-text">{props.card.detailText}</p>
        </div>
      </div>
      {props.card.canChange && (
        <div className="my-booking__actions">
          <Link className="btn btn--secondary" to={props.card.changePath} aria-label={props.card.changeLabel}>
            {myBookingsTexts.changeTimeButtonText}
          </Link>
          <button
            className="btn btn--danger"
            type="button"
            aria-label={props.card.cancelLabel}
            onClick={cancelThisBooking}
          >
            {myBookingsTexts.cancelButtonText}
          </button>
        </div>
      )}
    </li>
  )
}
