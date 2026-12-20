// Den gröna rutan när något lyckades
type SuccessNoticeProps = {
  title: string
  text: string
}

// Visar rutan. role status: skärmläsaren läser upp den utan att avbryta
export const SuccessNotice = (props: SuccessNoticeProps) => {
  return (
    <div className="notice notice--success" role="status">
      <img src="/icons/check-success.svg" alt="" width="20" height="20" />
      <div className="notice__text">
        <p className="notice__title">{props.title}</p>
        <p>{props.text}</p>
      </div>
    </div>
  )
}
