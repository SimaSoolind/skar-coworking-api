// Den röda felrutan i bokningen
type BookingErrorNoticeProps = {
  id: string
  title: string
  text: string
}

// role alert: skärmläsaren läser upp felet direkt
export const BookingErrorNotice = (props: BookingErrorNoticeProps) => {
  return (
    <div className="notice notice--error" role="alert" id={props.id} tabIndex={-1}>
      <img src="/icons/warning.svg" alt="" width="20" height="20" />
      <div className="notice__text">
        <p className="notice__title">{props.title}</p>
        <p>{props.text}</p>
      </div>
    </div>
  )
}
