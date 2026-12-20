// Knappen Logga ut i sidhuvudet
import { logOutText } from '../../texts/commonTexts.ts'

type LogoutButtonProps = {
  onLogOut: () => void
}

// Ett klick kör logOut i useLogout
export const LogoutButton = (props: LogoutButtonProps) => {
  return (
    <button className="btn btn--ghost" type="button" onClick={props.onLogOut}>
      {logOutText}
    </button>
  )
}
