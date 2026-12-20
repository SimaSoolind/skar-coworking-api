// Sidan Admin – översikt
import { AdminGate } from '../components/admin/AdminGate.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { useAdminOverview } from '../hooks/admin/useAdminOverview.ts'
import { useIsWideScreen } from '../hooks/admin/useIsWideScreen.ts'
import * as adminTexts from '../texts/adminTexts.ts'
import { AdminBookingCards } from '../components/admin/AdminBookingCards.tsx'
import { AdminBookingTable } from '../components/admin/AdminBookingTable.tsx'
import { AdminFilters } from '../components/admin/AdminFilters.tsx'
import { AdminHeading } from '../components/admin/AdminHeading.tsx'
import { BookingErrorNotice } from '../components/shared/BookingErrorNotice.tsx'
import { ConfirmDialog } from '../components/shared/ConfirmDialog.tsx'
import { EmptyBookings } from '../components/shared/EmptyBookings.tsx'
import { LoadError } from '../components/shared/LoadError.tsx'
import { OccupancyCard, OccupancySkeleton } from '../components/admin/OccupancyCard.tsx'

// Logiken finns i useAdminOverview. Bokningarna kommer från getBookings i src/controllers/booking-controller.ts
const AdminOverviewContent = () => {
  const overview = useAdminOverview()
  const isWideScreen = useIsWideScreen()
  const hasNoLoadError = !overview.hasLoadError
  const isLoaded = !overview.isLoading
  const showTable = !overview.isEmpty && isWideScreen
  const showCards = !overview.isEmpty && !isWideScreen
  const hasRemoveError = overview.remover.removeError !== ''

  return (
    <main id="main" className="container admin-page" data-context="app">
      <AdminHeading title={adminTexts.overviewTitle} text={adminTexts.overviewLead} />
      {overview.hasLoadError && (
        <LoadError
          id={adminTexts.adminAlertId}
          title={adminTexts.overviewErrorTitle}
          text={overview.loadError}
          onTryAgain={overview.reload}
        />
      )}
      {hasNoLoadError && (
        <>
          <section className="admin-section" aria-labelledby={adminTexts.occupancyTitleId}>
            <h2 className="admin-section__title" id={adminTexts.occupancyTitleId}>
              {adminTexts.occupancyTitle}
            </h2>
            <div className="occupancy-cards">
              {overview.isLoading && (
                <>
                  <OccupancySkeleton />
                  <OccupancySkeleton />
                </>
              )}
              {isLoaded && (
                <>
                  <OccupancyCard occupancy={overview.occupancyNow} text={overview.bookedNowText} />
                  <OccupancyCard occupancy={overview.occupancyToday} text={adminTexts.bookedTodayText} />
                </>
              )}
            </div>
          </section>
          <section className="admin-section admin-section--bookings" aria-labelledby={adminTexts.allBookingsTitleId}>
            <h2 className="admin-section__title" id={adminTexts.allBookingsTitleId}>
              {adminTexts.allBookingsTitle}
            </h2>
            <AdminFilters
              rooms={overview.rooms}
              searchText={overview.searchText}
              roomFilter={overview.roomFilter}
              date={overview.date}
              onSearch={overview.setSearchText}
              onChooseRoom={overview.setRoomFilter}
              onChooseDate={overview.setDate}
            />
            <p className="small-text" aria-live="polite">
              {overview.statusText}
            </p>
            {hasRemoveError && (
              <BookingErrorNotice
                id={adminTexts.adminAlertId}
                title={adminTexts.removeBookingErrorTitle}
                text={overview.remover.removeError}
              />
            )}
            {overview.isEmpty && <EmptyBookings className="empty-list empty-list--roomy" text={overview.emptyText} />}
            {showTable && (
              <AdminBookingTable items={overview.items} isLoading={overview.isLoading} onRemove={overview.askRemove} />
            )}
            {showCards && (
              <AdminBookingCards items={overview.items} isLoading={overview.isLoading} onRemove={overview.askRemove} />
            )}
          </section>
        </>
      )}
      <ConfirmDialog
        id={adminTexts.adminDialogId}
        title={adminTexts.removeBookingTitle}
        text={overview.remover.question}
        cancelText={adminTexts.cancelText}
        confirmText={adminTexts.removeBookingText}
        onCancel={overview.remover.cancelRemove}
        onConfirm={overview.remover.confirmRemove}
      />
    </main>
  )
}

// AdminGate visar innehållet bara för Admin. Innehållet hämtar data först då
export const AdminOverviewPage = () => {
  usePageTitle('Admin – översikt')
  return (
    <AdminGate>
      <AdminOverviewContent />
    </AdminGate>
  )
}
