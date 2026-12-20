// Sidan Rum: alla rum (getRooms i src/controllers/room-controller.ts), med filter på typ och antal personer
import { ErrorMessage } from '../components/shared/ErrorMessage.tsx'
import { RoomFilter } from '../components/rooms/RoomFilter.tsx'
import { RoomGroup } from '../components/rooms/RoomGroup.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { useRoomFilter } from '../hooks/shared/useRoomFilter.ts'
import { useRooms } from '../hooks/shared/useRooms.ts'

// Visar rubriken, filtret och rummen i två grupper
export const RoomsPage = () => {
  usePageTitle('Rum')
  const roomsResult = useRooms()
  const filter = useRoomFilter(roomsResult.rooms)

  return (
    <main id="main" className="container rooms-page" data-context="app">
      <div className="page-heading">
        <h1>Rum</h1>
        <p className="page-heading__text">Välj typ och hur många ni är. Klicka på ett rum för att se lediga tider.</p>
      </div>

      <div className="rooms-layout">
        <RoomFilter
          isTypeChosen={filter.isTypeChosen}
          chooseType={filter.chooseType}
          isPeopleChosen={filter.isPeopleChosen}
          choosePeople={filter.choosePeople}
          isMoreFiltersOpen={filter.isMoreFiltersOpen}
          toggleMoreFilters={filter.toggleMoreFilters}
        />

        <div className="room-results">
          {roomsResult.isLoading && <p className="text-muted">Laddar rummen …</p>}
          <ErrorMessage text={roomsResult.errorMessage} />
          <p className="room-results__count" aria-live="polite">
            {filter.resultText}
          </p>
          {filter.isEmpty && (
            <div className="empty-state">
              <p className="empty-state__title">Inga rum passar filtret.</p>
              <p>Välj färre personer eller en annan typ.</p>
              <button className="btn btn--secondary" type="button" onClick={filter.resetFilters}>
                Visa alla rum
              </button>
            </div>
          )}
          {filter.hasConferenceRooms && (
            <RoomGroup title="Konferensrum" countText={filter.conferenceCountText} rooms={filter.conferenceRooms} />
          )}
          {filter.hasWorkspaces && (
            <RoomGroup title="Arbetsplatser" countText={filter.workspaceCountText} rooms={filter.workspaces} />
          )}
        </div>
      </div>
    </main>
  )
}
