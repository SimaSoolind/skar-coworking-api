// Tre grå kort medan Mina bokningar laddar
import { loadingBookingsText } from '../../texts/myBookingsTexts.ts'

// Ett grått kort. Bara för ögat
const MyBookingSkeleton = () => {
  return (
    <li className="surface-card my-booking" aria-hidden="true">
      <span className="my-booking__top">
        <span className="skeleton my-booking__image" />
        <span className="my-booking__info">
          <span className="skeleton my-booking-skeleton my-booking-skeleton--title" />
          <span className="skeleton my-booking-skeleton my-booking-skeleton--time" />
          <span className="skeleton my-booking-skeleton my-booking-skeleton--detail" />
        </span>
      </span>
      <span className="my-booking__actions">
        <span className="skeleton skeleton-button" />
        <span className="skeleton skeleton-button my-booking-skeleton--second" />
      </span>
    </li>
  )
}

// aria-live: skärmläsaren hör "Hämtar bokningar…"
export const BookingListSkeleton = () => {
  return (
    <>
      <p className="small-text" aria-live="polite">
        {loadingBookingsText}
      </p>
      <ul className="my-bookings-list" aria-busy="true">
        <MyBookingSkeleton />
        <MyBookingSkeleton />
        <MyBookingSkeleton />
      </ul>
    </>
  )
}
