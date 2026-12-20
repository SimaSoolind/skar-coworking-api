// Ett kort i Dagens beläggning
import type { Occupancy } from '../../types/admin.ts'

type OccupancyCardProps = {
  occupancy: Occupancy
  text: string
}

// Staplarna är bara för ögat (aria-hidden)
export const OccupancyCard = (props: OccupancyCardProps) => {
  return (
    <div className="surface-card occupancy-card">
      <p className="occupancy-card__stat">
        <span className="occupancy-card__number">{props.occupancy.countText}</span>
        <span className="small-text">{props.text}</span>
      </p>
      <span className="occupancy-card__bars" aria-hidden="true">
        {props.occupancy.bars.map((isBooked, roomIndex) => (
          <span key={roomIndex} className="occupancy-card__bar" data-booked={isBooked} />
        ))}
      </span>
    </div>
  )
}

// Grått kort medan översikten laddar
export const OccupancySkeleton = () => {
  return (
    <div className="surface-card occupancy-card" aria-hidden="true">
      <span className="skeleton admin-skeleton admin-skeleton--number" />
      <span className="skeleton admin-skeleton admin-skeleton--label" />
    </div>
  )
}
