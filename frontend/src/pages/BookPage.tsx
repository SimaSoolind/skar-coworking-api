// Sidan Boka ett rum
import { BookingConfirmStep } from '../components/book/BookingConfirmStep.tsx'
import { BookingDoneStep } from '../components/book/BookingDoneStep.tsx'
import { BookingRoomStep } from '../components/book/BookingRoomStep.tsx'
import { BookingSteps } from '../components/book/BookingSteps.tsx'
import { BookingTimeStep } from '../components/book/BookingTimeStep.tsx'
import { useBookingFlow } from '../hooks/book/useBookingFlow.ts'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { bookingLead, bookingTitle } from '../texts/bookingTexts.ts'

// Ett steg i taget: tid, rum, bekräfta, klart. Bokningen sparas av createBooking i src/controllers/booking-controller.ts
export const BookPage = () => {
  usePageTitle('Boka')
  const booking = useBookingFlow()
  const timeStep = booking.timeStep
  const roomStep = booking.roomStep
  const confirmStep = booking.confirmStep

  return (
    <main id="main" className="container booking-page" data-context="app">
      <div className="page-heading">
        <h1>{bookingTitle}</h1>
        <p className="page-heading__text">{bookingLead}</p>
      </div>
      <BookingSteps steps={booking.steps} progressText={booking.progressText} />
      {booking.isTimeStep && (
        <BookingTimeStep
          choice={timeStep.choice}
          errors={timeStep.choiceErrors}
          isDateInvalid={timeStep.isDateInvalid}
          hourSlots={timeStep.hourSlots}
          timelineLabel={timeStep.timelineLabel}
          summary={timeStep.summary}
          onChooseDate={timeStep.chooseDate}
          onChooseStartHour={timeStep.chooseStartHour}
          onChooseEndHour={timeStep.chooseEndHour}
          onChooseHour={timeStep.chooseHour}
          onSubmit={booking.showRooms}
        />
      )}
      {booking.isRoomStep && (
        <BookingRoomStep
          choiceText={timeStep.choiceText}
          title={roomStep.roomsTitle}
          isLoading={roomStep.isLoading}
          errorMessage={roomStep.errorMessage}
          resultText={roomStep.resultText}
          rooms={roomStep.shownRooms}
          hasRooms={roomStep.hasShownRooms}
          isEmpty={roomStep.isEmpty}
          isTypeChosen={roomStep.isTypeChosen}
          onChooseType={roomStep.chooseType}
          onResetFilters={roomStep.resetFilters}
          onChooseRoom={booking.chooseRoom}
          onChangeTime={booking.changeTime}
        />
      )}
      {booking.isConfirmStep && (
        <BookingConfirmStep
          roomId={roomStep.roomId}
          summaryText={roomStep.summaryText}
          detailText={roomStep.roomDetailText}
          isLoggedIn={booking.isLoggedIn}
          isNotLoggedIn={booking.isNotLoggedIn}
          isLoggedOut={confirmStep.isLoggedOut}
          hasConflict={confirmStep.hasConflict}
          hasProblem={confirmStep.hasProblem}
          problemTitle={confirmStep.problemTitle}
          problemText={confirmStep.problemText}
          canConfirm={booking.canConfirm}
          isSending={confirmStep.isSending}
          confirmText={confirmStep.confirmText}
          loginPath={booking.loginPath}
          onConfirm={booking.confirmBooking}
          onChangeRoom={booking.changeRoom}
          onChangeTime={booking.changeTime}
        />
      )}
      {booking.isDoneStep && (
        <BookingDoneStep receiptText={confirmStep.receiptText} onBookAnother={booking.bookAnother} />
      )}
    </main>
  )
}
