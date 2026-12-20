// Sidan Admin – användare
import { AdminGate } from '../components/admin/AdminGate.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { useAdminUsers } from '../hooks/admin/useAdminUsers.ts'
import { useIsWideScreen } from '../hooks/admin/useIsWideScreen.ts'
import * as adminTexts from '../texts/adminTexts.ts'
import { AdminHeading } from '../components/admin/AdminHeading.tsx'
import { AdminUserCards } from '../components/admin/AdminUserCards.tsx'
import { AdminUserTable } from '../components/admin/AdminUserTable.tsx'
import { BookingErrorNotice } from '../components/shared/BookingErrorNotice.tsx'
import { ConfirmDialog } from '../components/shared/ConfirmDialog.tsx'
import { LoadError } from '../components/shared/LoadError.tsx'

// Logiken finns i useAdminUsers. Listan kommer från getUsers i src/controllers/user-controller.ts
const AdminUsersContent = () => {
  const adminUsers = useAdminUsers()
  const isWideScreen = useIsWideScreen()
  const hasRemoveError = adminUsers.remover.removeError !== ''

  return (
    <main id="main" className="container admin-page" data-context="app">
      <AdminHeading title={adminTexts.usersTitle} text={adminUsers.countText} />
      {adminUsers.hasLoadError && (
        <LoadError
          id={adminTexts.adminAlertId}
          title={adminTexts.usersErrorTitle}
          text={adminUsers.loadError}
          onTryAgain={adminUsers.reload}
        />
      )}
      {hasRemoveError && (
        <BookingErrorNotice
          id={adminTexts.adminAlertId}
          title={adminTexts.removeAccountErrorTitle}
          text={adminUsers.remover.removeError}
        />
      )}
      {adminUsers.hasUsers && isWideScreen && (
        <AdminUserTable users={adminUsers.items} onRemove={adminUsers.askRemove} />
      )}
      {adminUsers.hasUsers && !isWideScreen && (
        <AdminUserCards users={adminUsers.items} onRemove={adminUsers.askRemove} />
      )}
      <ConfirmDialog
        id={adminTexts.adminDialogId}
        title={adminUsers.remover.question}
        text={adminTexts.removeAccountDialogText}
        cancelText={adminTexts.cancelText}
        confirmText={adminTexts.removeAccountText}
        onCancel={adminUsers.remover.cancelRemove}
        onConfirm={adminUsers.remover.confirmRemove}
      />
    </main>
  )
}

// AdminGate visar innehållet bara för Admin. Innehållet hämtar data först då
export const AdminUsersPage = () => {
  usePageTitle('Admin – användare')
  return (
    <AdminGate>
      <AdminUsersContent />
    </AdminGate>
  )
}
