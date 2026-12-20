// Ett rum i listan Hantera rum
import * as adminTexts from '../../texts/adminTexts.ts'
import { getRoomImagePath } from '../../texts/roomTexts.ts'
import type { Room } from '../../types/room.ts'

type AdminRoomCardProps = {
  room: Room
  onEdit: (room: Room) => void
  onRemove: (room: Room) => void
}

// Bild, namn, storlek och knapparna Ändra och Ta bort.
// Knapparnas aria-label säger rummets namn, till exempel "Ändra Holmen", för skärmläsaren
export const AdminRoomCard = (props: AdminRoomCardProps) => {
  const imagePath = getRoomImagePath(props.room.id)
  const detailText = adminTexts.getRoomDetailText(props.room)
  const changeLabel = adminTexts.getChangeRoomLabel(props.room.name)
  const removeLabel = adminTexts.getRemoveRoomLabel(props.room.name)

  const editThisRoom = () => {
    props.onEdit(props.room)
  }

  const removeThisRoom = () => {
    props.onRemove(props.room)
  }

  return (
    <li className="surface-card admin-room">
      <div className="admin-room__top">
        <img className="admin-room__image" src={imagePath} alt="" />
        <div className="admin-card__info">
          <h2 className="admin-card__title">{props.room.name}</h2>
          <p className="small-text">{detailText}</p>
        </div>
      </div>
      <div className="admin-room__actions">
        <button className="btn btn--secondary" type="button" aria-label={changeLabel} onClick={editThisRoom}>
          {adminTexts.changeText}
        </button>
        <button className="btn btn--danger" type="button" aria-label={removeLabel} onClick={removeThisRoom}>
          {adminTexts.removeText}
        </button>
      </div>
    </li>
  )
}
