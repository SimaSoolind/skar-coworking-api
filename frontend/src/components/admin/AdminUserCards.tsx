// Alla användare som kort (mobil)
import { usersLinkText } from '../../texts/adminTexts.ts'
import type { AdminUserItem } from '../../types/admin.ts'
import { AdminUserName } from './AdminUserName.tsx'
import { RemoveAccountButton } from './RemoveAccountButton.tsx'
import { RoleBadge } from './RoleBadge.tsx'

type AdminUserCardsProps = {
  users: AdminUserItem[]
  onRemove: (user: AdminUserItem) => void
}

// Ett kort per användare: namn, roll och Ta bort
export const AdminUserCards = (props: AdminUserCardsProps) => {
  return (
    <ul className="admin-cards" aria-label={usersLinkText}>
      {props.users.map((user) => (
        <li key={user.id} className="surface-card admin-card admin-card--user">
          <div className="admin-card__row">
            <AdminUserName user={user} />
            <RoleBadge user={user} />
          </div>
          <RemoveAccountButton user={user} onRemove={props.onRemove} />
        </li>
      ))}
    </ul>
  )
}
