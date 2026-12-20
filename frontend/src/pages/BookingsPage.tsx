// Sidan Mina bokningar
import { Link } from 'react-router'
import { BookingErrorNotice } from '../components/shared/BookingErrorNotice.tsx'
import { BookingTabs } from '../components/my-bookings/BookingTabs.tsx'
import { CancelBookingDialog } from '../components/my-bookings/CancelBookingDialog.tsx'
import { EmptyBookings } from '../components/shared/EmptyBookings.tsx'
import { BookingInfoNotice } from '../components/shared/BookingInfoNotice.tsx'
import { BookingListSkeleton } from '../components/my-bookings/BookingListSkeleton.tsx'
import { LoadError } from '../components/shared/LoadError.tsx'
import { MyBookingCard } from '../components/my-bookings/MyBookingCard.tsx'
import { MyBookingsLogin } from '../components/my-bookings/MyBookingsLogin.tsx'
import { SuccessNotice } from '../components/shared/SuccessNotice.tsx'
import { useBookingsPage } from '../hooks/my-bookings/useBookingsPage.ts'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import * as myBookingsTexts from '../texts/myBookingsTexts.ts'

// Sidan Mina bokningar: dina bokningar (getBookings i src/controllers/booking-controller.ts), eller Logga in
export const BookingsPage = () => {
  usePageTitle('Mina bokningar')
  const myBookings = useBookingsPage()

  return (
    <main id="main" className="container my-bookings-page" data-context="app">
      <div className="page-heading">
        <h1>{myBookingsTexts.myBookingsTitle}</h1>
        {myBookings.isLoggedIn && <p className="page-heading__text">{myBookingsTexts.myBookingsLead}</p>}
        {myBookings.isAdmin && <p className="page-heading__text">{myBookingsTexts.adminHintText}</p>}
      </div>
      {myBookings.isChecking && <p className="small-text">{myBookingsTexts.checkingText}</p>}
      {myBookings.isNotLoggedIn && <MyBookingsLogin />}
      {myBookings.isLoggedIn && (
        <>
          <div className="my-bookings-live" aria-live="polite">
            {myBookings.hasRemovedNotice && (
              <BookingInfoNotice
                title={myBookings.removedNoticeTitle}
                text={myBookingsTexts.removedNoticeText}
                onClose={myBookings.closeNotice}
                closeText={myBookingsTexts.closeNoticeText}
              />
            )}
          </div>
          {myBookings.hasCancelledText && (
            <SuccessNotice title={myBookingsTexts.cancelledTitle} text={myBookings.cancel.cancelledText} />
          )}
          {myBookings.hasCancelError && (
            <BookingErrorNotice
              id={myBookingsTexts.cancelAlertId}
              title={myBookingsTexts.cancelErrorTitle}
              text={myBookings.cancel.errorText}
            />
          )}
          <BookingTabs
            tabs={myBookings.tabs.tabs}
            onChoose={myBookings.tabs.chooseTab}
            onKeyDown={myBookings.tabs.moveTabFocus}
          />
          <section
            className="my-bookings-panel"
            id={myBookingsTexts.bookingsPanelId}
            role="tabpanel"
            aria-labelledby={myBookings.tabs.selectedTabId}
          >
            {myBookings.isLoading && <BookingListSkeleton />}
            {myBookings.hasError && (
              <LoadError
                id={myBookingsTexts.loadAlertId}
                title={myBookingsTexts.loadErrorTitle}
                text={myBookings.errorMessage}
                onTryAgain={myBookings.tryAgain}
              />
            )}
            {myBookings.hasCards && (
              <>
                <p className="small-text">{myBookings.orderText}</p>
                <ul className="my-bookings-list" aria-label={myBookingsTexts.bookingListLabel}>
                  {myBookings.cards.map((card) => (
                    <MyBookingCard key={card.id} card={card} onCancel={myBookings.cancel.openDialog} />
                  ))}
                </ul>
              </>
            )}
            {myBookings.isUpcomingEmpty && (
              <EmptyBookings className="empty-list" text={myBookingsTexts.noUpcomingText}>
                <Link className="btn" to="/book">
                  {myBookingsTexts.bookRoomText}
                </Link>
              </EmptyBookings>
            )}
            {myBookings.isPastEmpty && <EmptyBookings className="empty-list" text={myBookingsTexts.noPastText} />}
          </section>
          <CancelBookingDialog
            questionText={myBookings.cancel.questionText}
            onCancel={myBookings.cancel.closeDialog}
            onConfirm={myBookings.cancel.confirmCancel}
          />
        </>
      )}
    </main>
  )
}
