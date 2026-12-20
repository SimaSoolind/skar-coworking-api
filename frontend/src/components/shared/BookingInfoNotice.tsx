// Den blå inforutan, till exempel "Logga in för att boka"
type BookingInfoNoticeProps = {
  title: string
  text: string
  onClose?: () => void
  closeText?: string
  role?: 'status'
}

// Med onClose får rutan en stängknapp
export const BookingInfoNotice = (props: BookingInfoNoticeProps) => {
  const hasCloseButton = props.onClose !== undefined

  return (
    <div className="notice notice--info" role={props.role}>
      <img src="/icons/info.svg" alt="" width="20" height="20" />
      <div className="notice__text">
        <p className="notice__title">{props.title}</p>
        <p>{props.text}</p>
      </div>
      {hasCloseButton && (
        <button className="btn btn--ghost btn--sm notice__close" type="button" onClick={props.onClose}>
          {props.closeText}
        </button>
      )}
    </div>
  )
}
