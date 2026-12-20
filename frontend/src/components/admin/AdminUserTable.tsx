// Alla användare som tabell (dator)
import * as adminTexts from '../../texts/adminTexts.ts'
import type { AdminUserItem } from '../../types/admin.ts'
import { AdminUserName } from './AdminUserName.tsx'
import { RemoveAccountButton } from './RemoveAccountButton.tsx'
import { RoleBadge } from './RoleBadge.tsx'

type AdminUserTableProps = {
  users: AdminUserItem[]
  onRemove: (user: AdminUserItem) => void
}

// En rad per användare: namn, roll och Ta bort
export const AdminUserTable = (props: AdminUserTableProps) => {
  return (
    <div className="surface-card admin-table-box">
      <table className="admin-table admin-table--users">
        <caption className="visually-hidden">{adminTexts.usersLinkText}</caption>
        <thead>
          <tr>
            <th scope="col">{adminTexts.usernameColumnText}</th>
            <th scope="col">{adminTexts.roleColumnText}</th>
            <th scope="col" className="admin-table__action">
              {adminTexts.actionColumnText}
            </th>
          </tr>
        </thead>
        <tbody>
          {props.users.map((user) => (
            <tr key={user.id}>
              <td>
                <AdminUserName user={user} />
              </td>
              <td>
                <RoleBadge user={user} />
              </td>
              <td className="admin-table__action">
                <RemoveAccountButton user={user} onRemove={props.onRemove} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
