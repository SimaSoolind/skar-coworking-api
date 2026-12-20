// Filtret på sidan Rum: typ och antal personer
import { peopleOptions, typeOptions } from '../../texts/roomFilterOptions.ts'
import type { RoomTypeChoice } from '../../types/room-filter.ts'
import { FilterChip } from '../shared/FilterChip.tsx'

type RoomFilterProps = {
  isTypeChosen: (type: RoomTypeChoice) => boolean
  chooseType: (type: string) => void
  isPeopleChosen: (people: number) => boolean
  choosePeople: (people: string) => void
  isMoreFiltersOpen: boolean
  toggleMoreFilters: () => void
}

// Knappar för typ och antal personer. Till vänster på dator, överst på mobil
export const RoomFilter = (props: RoomFilterProps) => {
  return (
    <aside className="room-filter" aria-labelledby="filter-title">
      <h2 id="filter-title" className="room-filter__title">
        Filtrera
      </h2>
      <fieldset className="room-filter__group">
        <legend className="room-filter__legend">Typ</legend>
        <div className="room-filter__chips">
          {typeOptions.map((option) => (
            <FilterChip
              key={option.value}
              label={option.label}
              value={option.value}
              isPressed={props.isTypeChosen(option.value)}
              onChoose={props.chooseType}
            />
          ))}
        </div>
      </fieldset>
      {/* Bara på mobil: knappen visar och döljer Antal personer. aria-expanded säger om den är öppen */}
      <button
        className="btn btn--secondary room-filter__more"
        type="button"
        aria-expanded={props.isMoreFiltersOpen}
        aria-controls="people-filter"
        onClick={props.toggleMoreFilters}
      >
        Fler filter: antal personer
      </button>
      <fieldset
        id="people-filter"
        className="room-filter__group room-filter__people"
        data-open={props.isMoreFiltersOpen}
      >
        <legend className="room-filter__legend">Antal personer</legend>
        <div className="room-filter__chips">
          {peopleOptions.map((option) => (
            <FilterChip
              key={option.label}
              label={option.label}
              value={String(option.people)}
              isPressed={props.isPeopleChosen(option.people)}
              onChoose={props.choosePeople}
            />
          ))}
        </div>
      </fieldset>
    </aside>
  )
}
