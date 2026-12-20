// Alla bokningar som kort (mobil)
import * as adminTexts from '../../texts/adminTexts.ts'
import type { AdminBookingItem } from '../../types/admin.ts'
import { AdminBookingSkeletonCard } from './AdminBookingSkeleton.tsx'
import { PersonName } from './PersonName.tsx'
import { RoomImage } from './RoomImage.tsx'

type AdminBookingCardProps = {
  item: AdminBookingItem
  onRemove: (item: AdminBookingItem) => void
}

// Ett kort per bokning
const AdminBookingCard = (props: AdminBookingCardProps) => {
  const removeThisBooking = () => {
    props.onRemove(props.item)
  }

  return (
    <li className="surface-card admin-card">
      <div className="admin-card__top">
        <RoomImage className="admin-card__image" roomId={props.item.roomId} />
        <div className="admin-card__info">
          <h3 className="admin-card__title">{props.item.roomName}</h3>
          <PersonName username={props.item.username} />
          <p className="small-text">{props.item.timeText}</p>
        </div>
      </div>
      <button
        className="btn btn--danger admin-card__button"
        type="button"
        aria-label={props.item.removeLabel}
        onClick={removeThisBooking}
      >
        {adminTexts.removeText}
      </button>
    </li>
  )
}

type AdminBookingCardsProps = {
  items: AdminBookingItem[]
  isLoading: boolean
  onRemove: (item: AdminBookingItem) => void
}

// Listan med kort. Tre grå kort medan den laddar. aria-busy: skärmläsaren hör att listan laddar
export const AdminBookingCards = (props: AdminBookingCardsProps) => {
  return (
    <ul className="admin-cards" aria-label={adminTexts.bookingTableCaption} aria-busy={props.isLoading}>
      {props.isLoading && (
        <>
          <AdminBookingSkeletonCard />
          <AdminBookingSkeletonCard />
          <AdminBookingSkeletonCard />
        </>
      )}
      {props.items.map((item) => (
        <AdminBookingCard key={item.id} item={item} onRemove={props.onRemove} />
      ))}
    </ul>
  )
}
