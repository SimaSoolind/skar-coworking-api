// Ett felmeddelande. Skärmläsaren läser upp det direkt

type ErrorMessageProps = {
  text: string
}

// Tom text visar inget
export const ErrorMessage = (props: ErrorMessageProps) => {
  return (
    <>
      {props.text && (
        <p className="alert alert--error" role="alert">
          {props.text}
        </p>
      )}
    </>
  )
}
