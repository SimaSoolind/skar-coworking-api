// Användarnamnet, med (du) efter ditt eget konto
import { ownAccountText } from '../../texts/adminTexts.ts'
import type { AdminUserItem } from '../../types/admin.ts'

type AdminUserNameProps = {
  user: AdminUserItem
}

// Namnet, och "(du)" om det är ditt konto
export const AdminUserName = (props: AdminUserNameProps) => {
  return (
    <span className="admin-user">
      <span className="admin-user__name">{props.user.username}</span>
      {props.user.isOwnAccount && <span className="small-text">{ownAccountText}</span>}
    </span>
  )
}
