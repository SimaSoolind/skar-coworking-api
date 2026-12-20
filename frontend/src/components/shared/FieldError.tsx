// Feltexten under ett fält, med ikon
type FieldErrorProps = {
  id: string
  text: string
}

// Visar felet. Fältet pekar hit med aria-describedby. Tom text visar inget
export const FieldError = (props: FieldErrorProps) => {
  return (
    <>
      {props.text && (
        <p className="account-field__error" id={props.id}>
          <img src="/icons/warning-small.svg" alt="" width="16" height="16" />
          <span>{props.text}</span>
        </p>
      )}
    </>
  )
}
