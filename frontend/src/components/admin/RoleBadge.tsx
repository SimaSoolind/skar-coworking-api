// Rollmärket: Admin eller Användare, med ikon
import type { AdminUserItem } from '../../types/admin.ts'

type RoleBadgeProps = {
  user: AdminUserItem
}

// data-role styr färgen: rosa för Admin, grön för Användare
export const RoleBadge = (props: RoleBadgeProps) => {
  return (
    <span className="role-badge" data-role={props.user.role}>
      <img src={props.user.roleIcon} alt="" width="16" height="16" />
      {props.user.roleText}
    </span>
  )
}
