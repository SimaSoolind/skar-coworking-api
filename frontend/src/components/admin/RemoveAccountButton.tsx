// Knappen Ta bort konto. Ditt eget konto: knappen är avstängd
import { cannotRemoveSelfId, cannotRemoveSelfText, removeAccountText } from '../../texts/adminTexts.ts'
import type { AdminUserItem } from '../../types/admin.ts'

type RemoveAccountButtonProps = {
  user: AdminUserItem
  onRemove: (user: AdminUserItem) => void
}

// Ditt konto: avstängd knapp med förklaring under. Andras konton: röd knapp.
// aria-disabled gör att knappen går att nå med Tab, så att förklaringen läses upp
export const RemoveAccountButton = (props: RemoveAccountButtonProps) => {
  const isOtherAccount = !props.user.isOwnAccount

  // För ditt eget konto gör useAdminUsers ingenting
  const removeThisUser = () => {
    props.onRemove(props.user)
  }

  return (
    <div className="remove-account">
      {props.user.isOwnAccount && (
        <>
          <button
            className="btn remove-account__button"
            type="button"
            aria-disabled="true"
            aria-describedby={cannotRemoveSelfId}
            onClick={removeThisUser}
          >
            {removeAccountText}
          </button>
          <p className="small-text remove-account__help" id={cannotRemoveSelfId}>
            {cannotRemoveSelfText}
          </p>
        </>
      )}
      {isOtherAccount && (
        <button
          className="btn btn--danger remove-account__button"
          type="button"
          aria-label={props.user.removeLabel}
          onClick={removeThisUser}
        >
          {removeAccountText}
        </button>
      )}
    </div>
  )
}
