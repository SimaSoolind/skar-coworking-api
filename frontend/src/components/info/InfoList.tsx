// En lista med rosa punkter på info-sidorna
import type { InfoPoint } from '../../types/info.ts'

type InfoListProps = {
  points: InfoPoint[]
}

// Visar varje punkt. Har punkten en titel står den i fetstil först
export const InfoList = (props: InfoListProps) => {
  return (
    <ul className="info-list">
      {/* Titel + text blir en nyckel som inte finns två gånger */}
      {props.points.map((point) => (
        <li key={point.title + point.text} className="info-list__item">
          <img src="/icons/bullet.svg" alt="" width="8" height="27" />
          <p className="info-list__text">
            {point.title && <strong>{point.title}</strong>}
            {point.text}
          </p>
        </li>
      ))}
    </ul>
  )
}
