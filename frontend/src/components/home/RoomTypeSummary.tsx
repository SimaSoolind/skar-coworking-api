// En rumstyp på startsidan: namn, antal och en kort text

type RoomTypeSummaryProps = {
  title: string
  summary: string
  text: string
}

// Visar namnet på rumstypen, antalet och texten
export const RoomTypeSummary = (props: RoomTypeSummaryProps) => {
  return (
    <div className="room-type">
      <h3 className="room-type__title">{props.title}</h3>
      <p className="room-type__summary">{props.summary}</p>
      <p className="room-type__text">{props.text}</p>
    </div>
  )
}
