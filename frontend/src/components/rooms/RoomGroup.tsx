// En grupp rum med rubrik och antal
import { Link } from 'react-router'
import { getRoomDescription } from '../../texts/roomDescriptions.ts'
import { getCapacityText, getRoomImagePath, getRoomTypeText } from '../../texts/roomTexts.ts'
import type { Room } from '../../types/room.ts'

type RoomCardProps = {
  room: Room
}

// Ett rumskort. Hela kortet är en länk till bokningen
const RoomCard = (props: RoomCardProps) => {
  const imagePath = getRoomImagePath(props.room.id)
  const typeText = getRoomTypeText(props.room.type)
  const description = getRoomDescription(props.room.id)
  const capacityText = getCapacityText(props.room.capacity)

  return (
    <li className="room-card-item">
      <Link className="card card--link room-card" to="/book">
        <img className="room-card__image" src={imagePath} alt="" />
        <span className="room-card__content">
          <span className="eyebrow">{typeText}</span>
          <h3 className="room-card__name">{props.room.name}</h3>
          <span className="room-card__text">{description}</span>
          <span className="room-card__capacity">
            <img src="/icons/person.svg" alt="" width="16" height="16" />
            {capacityText}
          </span>
          <span className="room-card__link">
            Se lediga tider
            <img src="/icons/arrow.svg" alt="" width="16" height="16" />
          </span>
        </span>
      </Link>
    </li>
  )
}

type RoomGroupProps = {
  title: string
  countText: string
  rooms: Room[]
}

// Rubriken med antal, och ett kort för varje rum
export const RoomGroup = (props: RoomGroupProps) => {
  return (
    <section className="room-group">
      <h2 className="room-group__title">
        {props.title} <span className="room-group__count">{props.countText}</span>
      </h2>
      <ul className="room-grid">
        {props.rooms.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </ul>
    </section>
  )
}
