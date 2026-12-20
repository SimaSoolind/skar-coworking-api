// Steg 2 i bokningen: välj rum
import * as bookingTexts from '../../texts/bookingTexts.ts'
import type { Room } from '../../types/room.ts'
import type { RoomTypeChoice } from '../../types/room-filter.ts'
import { BookingRoomCard } from './BookingRoomCard.tsx'
import { ErrorMessage } from '../shared/ErrorMessage.tsx'
import { FilterChip } from '../shared/FilterChip.tsx'

// Ett grått kort medan rummen laddar. Bara för ögat
const BookingRoomSkeleton = () => {
  return (
    <li className="surface-card booking-room" aria-hidden="true">
      <span className="skeleton booking-room__image booking-room__image--skeleton" />
      <span className="booking-room__content">
        <span className="booking-room__info">
          <span className="skeleton skeleton--line booking-skeleton--short" />
          <span className="skeleton skeleton--title" />
          <span className="skeleton skeleton--line" />
          <span className="skeleton booking-skeleton--badge" />
        </span>
        <span className="skeleton skeleton-button" />
      </span>
    </li>
  )
}

type BookingRoomStepProps = {
  choiceText: string
  title: string
  isLoading: boolean
  errorMessage: string
  resultText: string
  rooms: Room[]
  hasRooms: boolean
  isEmpty: boolean
  isTypeChosen: (type: RoomTypeChoice) => boolean
  onChooseType: (type: string) => void
  onResetFilters: () => void
  onChooseRoom: (roomId: number) => void
  onChangeTime: () => void
}

// Fyra grå kort. På mobil döljer CSS det fjärde
const skeletonKeys = [1, 2, 3, 4]

// Steg 2: ditt val, filtret och rummen.
// Servern säger inte vilka rum som är lediga. En krock ger 409 i steg 3
export const BookingRoomStep = (props: BookingRoomStepProps) => {
  return (
    <section className="booking-rooms" aria-labelledby={bookingTexts.stepHeadingId}>
      <div className="surface-card booking-choice">
        <p className="small-title booking-choice__text">
          <span className="booking-choice__label">{bookingTexts.yourChoiceText}</span>
          <span>{props.choiceText}</span>
        </p>
        {/* "Ändra" på mobil, "Ändra dag och tid" på dator. Skärmläsaren hör alltid hela */}
        <button
          className="btn btn--ghost"
          type="button"
          aria-label={bookingTexts.changeTimeText}
          onClick={props.onChangeTime}
        >
          <span className="booking-choice__short">{bookingTexts.changeShortText}</span>
          <span className="booking-choice__long">{bookingTexts.changeTimeText}</span>
        </button>
      </div>
      <h2 className="booking-card__title" id={bookingTexts.stepHeadingId} tabIndex={-1}>
        {props.title}
      </h2>
      {/* aria-live: skärmläsaren läser upp texten när den ändras */}
      <p className="small-text" aria-live="polite">
        {props.isLoading && bookingTexts.loadingRoomsText}
        {props.resultText}
      </p>
      <fieldset className="booking-rooms__filter">
        <legend className="visually-hidden">{bookingTexts.roomTypeLegend}</legend>
        {bookingTexts.bookingTypeOptions.map((option) => (
          <FilterChip
            key={option.value}
            label={option.label}
            value={option.value}
            isPressed={props.isTypeChosen(option.value)}
            onChoose={props.onChooseType}
          />
        ))}
      </fieldset>
      <ErrorMessage text={props.errorMessage} />
      {props.isLoading && (
        <ul className="booking-rooms__list" aria-busy="true">
          {skeletonKeys.map((key) => (
            <BookingRoomSkeleton key={key} />
          ))}
        </ul>
      )}
      {props.isEmpty && (
        <div className="booking-empty">
          <p className="booking-empty__title">{bookingTexts.noRoomsTitle}</p>
          <p>{bookingTexts.noRoomsText}</p>
          <button className="btn btn--secondary" type="button" onClick={props.onResetFilters}>
            {bookingTexts.showAllRoomsText}
          </button>
        </div>
      )}
      {props.hasRooms && (
        <ul className="booking-rooms__list">
          {props.rooms.map((room) => (
            <BookingRoomCard key={room.id} room={room} onChoose={props.onChooseRoom} />
          ))}
        </ul>
      )}
    </section>
  )
}
