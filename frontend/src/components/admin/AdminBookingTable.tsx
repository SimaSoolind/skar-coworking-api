// Alla bokningar som tabell (dator)
import * as adminTexts from '../../texts/adminTexts.ts'
import type { AdminBookingItem } from '../../types/admin.ts'
import { AdminBookingSkeletonRow } from './AdminBookingSkeleton.tsx'
import { PersonName } from './PersonName.tsx'
import { RoomImage } from './RoomImage.tsx'

type AdminBookingRowProps = {
  item: AdminBookingItem
  onRemove: (item: AdminBookingItem) => void
}

// En rad per bokning
const AdminBookingRow = (props: AdminBookingRowProps) => {
  const removeThisBooking = () => {
    props.onRemove(props.item)
  }

  return (
    <tr>
      <td>
        <span className="admin-table__room">
          <RoomImage className="admin-table__image" roomId={props.item.roomId} />
          {props.item.roomName}
        </span>
      </td>
      <td>
        <PersonName username={props.item.username} />
      </td>
      <td>{props.item.timeText}</td>
      <td className="admin-table__action">
        <button
          className="btn btn--danger"
          type="button"
          aria-label={props.item.removeLabel}
          onClick={removeThisBooking}
        >
          {adminTexts.removeText}
        </button>
      </td>
    </tr>
  )
}

type AdminBookingTableProps = {
  items: AdminBookingItem[]
  isLoading: boolean
  onRemove: (item: AdminBookingItem) => void
}

// Tabellen. Tre grå rader medan den laddar. aria-busy: skärmläsaren hör att tabellen laddar
export const AdminBookingTable = (props: AdminBookingTableProps) => {
  return (
    <div className="surface-card admin-table-box">
      <table className="admin-table" aria-busy={props.isLoading}>
        <caption className="visually-hidden">{adminTexts.bookingTableCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{adminTexts.roomColumnText}</th>
            <th scope="col">{adminTexts.userColumnText}</th>
            <th scope="col">{adminTexts.timeColumnText}</th>
            <th scope="col" className="admin-table__action">
              {adminTexts.actionColumnText}
            </th>
          </tr>
        </thead>
        <tbody>
          {props.isLoading && (
            <>
              <AdminBookingSkeletonRow />
              <AdminBookingSkeletonRow />
              <AdminBookingSkeletonRow />
            </>
          )}
          {props.items.map((item) => (
            <AdminBookingRow key={item.id} item={item} onRemove={props.onRemove} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
