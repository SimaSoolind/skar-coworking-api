// Sidan Admin – rum
import { AdminGate } from '../components/admin/AdminGate.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { useAdminRooms } from '../hooks/admin/useAdminRooms.ts'
import * as adminTexts from '../texts/adminTexts.ts'
import { AdminHeading } from '../components/admin/AdminHeading.tsx'
import { AdminRoomCard } from '../components/admin/AdminRoomCard.tsx'
import { BookingErrorNotice } from '../components/shared/BookingErrorNotice.tsx'
import { ConfirmDialog } from '../components/shared/ConfirmDialog.tsx'
import { LoadError } from '../components/shared/LoadError.tsx'
import { RoomForm } from '../components/admin/RoomForm.tsx'

// Logiken finns i useAdminRooms och useRoomForm. Rummen kommer från getRooms i src/controllers/room-controller.ts
const AdminRoomsContent = () => {
  const adminRooms = useAdminRooms()
  const hasRemoveError = adminRooms.remover.removeError !== ''

  return (
    <main id="main" className="container admin-page" data-context="app">
      {adminRooms.isListShown && (
        <>
          <AdminHeading title={adminTexts.roomsTitle} text={adminRooms.countText}>
            <button className="btn admin-heading__button" type="button" onClick={adminRooms.openAddForm}>
              {adminTexts.addRoomText}
            </button>
          </AdminHeading>
          {adminRooms.hasLoadError && (
            <LoadError
              id={adminTexts.adminAlertId}
              title={adminTexts.roomsErrorTitle}
              text={adminRooms.loadError}
              onTryAgain={adminRooms.reload}
            />
          )}
          {hasRemoveError && (
            <BookingErrorNotice
              id={adminTexts.adminAlertId}
              title={adminTexts.removeRoomErrorTitle}
              text={adminRooms.remover.removeError}
            />
          )}
          {adminRooms.hasRooms && (
            <ul className="admin-cards" aria-label={adminTexts.roomsLinkText}>
              {adminRooms.rooms.map((room) => (
                <AdminRoomCard
                  room={room}
                  onEdit={adminRooms.openEditForm}
                  onRemove={adminRooms.askRemove}
                  key={room.id}
                />
              ))}
            </ul>
          )}
        </>
      )}
      {adminRooms.isFormOpen && (
        <>
          <AdminHeading title={adminTexts.roomsTitle} text="" />
          <RoomForm form={adminRooms.form} />
        </>
      )}
      <ConfirmDialog
        id={adminTexts.adminDialogId}
        title={adminRooms.remover.question}
        text={adminTexts.removeRoomDialogText}
        cancelText={adminTexts.cancelText}
        confirmText={adminTexts.removeRoomText}
        onCancel={adminRooms.remover.cancelRemove}
        onConfirm={adminRooms.remover.confirmRemove}
      />
    </main>
  )
}

// AdminGate visar innehållet bara för Admin. Innehållet hämtar data först då
export const AdminRoomsPage = () => {
  usePageTitle('Admin – rum')
  return (
    <AdminGate>
      <AdminRoomsContent />
    </AdminGate>
  )
}
