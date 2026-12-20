// Skicka-knappen i Logga in och Skapa konto
type AccountSubmitButtonProps = {
  text: string
  isSending: boolean
  isBlocked?: boolean
}

// aria-busy: skärmläsaren hör att knappen skickar. aria-disabled: knappen är låst men syns
export const AccountSubmitButton = (props: AccountSubmitButtonProps) => {
  // Skapa konto låses aldrig, så den skickar ingen isBlocked
  const isBlocked = props.isBlocked ?? false

  return (
    <button
      className="btn account-wide account-submit"
      type="submit"
      aria-busy={props.isSending}
      aria-disabled={isBlocked}
    >
      {/* Snurran visas medan formuläret skickas. alt="" för att den bara är pynt */}
      {props.isSending && (
        <img className="account-submit__spinner" src="/icons/spinner.svg" alt="" width="16" height="16" />
      )}
      <span>{props.text}</span>
    </button>
  )
}
