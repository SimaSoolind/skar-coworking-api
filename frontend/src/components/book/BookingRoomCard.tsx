// Ett rum i steg 2, med knappen Välj
import { chooseText, getChooseRoomLabel } from '../../texts/bookingTexts.ts'
import { getCapacityText, getRoomImagePath, getRoomTypeText } from '../../texts/roomTexts.ts'
import type { Room } from '../../types/room.ts'

type BookingRoomCardProps = {
  room: Room
  onChoose: (roomId: number) => void
}

// Kort på dator, rad på mobil. Knappen säger rummets namn för skärmläsaren, till exempel "Välj Holmen"
export const BookingRoomCard = (props: BookingRoomCardProps) => {
  const imagePath = getRoomImagePath(props.room.id)
  const typeText = getRoomTypeText(props.room.type)
  const capacityText = getCapacityText(props.room.capacity)
  const chooseLabel = getChooseRoomLabel(props.room.name)

  const chooseThisRoom = () => {
    props.onChoose(props.room.id)
  }

  return (
    <li className="surface-card booking-room">
      <img className="booking-room__image" src={imagePath} alt="" />
      <div className="booking-room__content">
        <div className="booking-room__info">
          <span className="eyebrow">{typeText}</span>
          <h3 className="booking-room__name">{props.room.name}</h3>
          <span className="small-text">{capacityText}</span>
        </div>
        <button className="btn booking-room__button" type="button" aria-label={chooseLabel} onClick={chooseThisRoom}>
          {chooseText}
        </button>
      </div>
    </li>
  )
}
