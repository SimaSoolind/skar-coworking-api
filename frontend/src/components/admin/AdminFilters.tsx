// Sök och filter i Alla bokningar
import type { ChangeEvent } from 'react'
import * as adminTexts from '../../texts/adminTexts.ts'
import type { Room } from '../../types/room.ts'
import { BookingField } from '../shared/BookingField.tsx'

type AdminFiltersProps = {
  rooms: Room[]
  searchText: string
  roomFilter: string
  date: string
  onSearch: (text: string) => void
  onChooseRoom: (roomId: string) => void
  onChooseDate: (date: string) => void
}

// Tre fält: sök, rum och dag
export const AdminFilters = (props: AdminFiltersProps) => {
  // Sökningen på användarnamn
  const searchThisText = (event: ChangeEvent<HTMLInputElement>) => {
    props.onSearch(event.target.value)
  }

  // "0" = alla rum
  const chooseThisRoom = (event: ChangeEvent<HTMLSelectElement>) => {
    props.onChooseRoom(event.target.value)
  }

  // Tomt = alla dagar
  const chooseThisDate = (event: ChangeEvent<HTMLInputElement>) => {
    props.onChooseDate(event.target.value)
  }

  return (
    <div className="admin-filters">
      <div className="field">
        <label className="field__label" htmlFor="admin-search">
          {adminTexts.searchLabel}
        </label>
        <input className="input" id="admin-search" type="search" value={props.searchText} onChange={searchThisText} />
      </div>
      <BookingField id="admin-room" label={adminTexts.roomFilterLabel} iconPath="/icons/chevron-down.svg" error="">
        <select
          className="input booking-field__input"
          id="admin-room"
          value={props.roomFilter}
          onChange={chooseThisRoom}
        >
          <option value="0">{adminTexts.allRoomsText}</option>
          {props.rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </BookingField>
      <BookingField id="admin-date" label={adminTexts.dateFilterLabel} iconPath="/icons/calendar.svg" error="">
        <input
          className="input booking-field__input"
          id="admin-date"
          type="date"
          value={props.date}
          onChange={chooseThisDate}
        />
      </BookingField>
    </div>
  )
}
