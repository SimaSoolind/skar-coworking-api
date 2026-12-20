// Typer för sidan Boka

// Vilket steg som syns: dag och tid, rum, bekräfta eller klart (kvittot)
export type BookingStepName = 'time' | 'room' | 'confirm' | 'done'

// Dagen och timmarna som användaren har valt. date är "2026-12-20", timmarna är hela timmar (9 = 09:00).
// startHour och endHour är val i formuläret, inte fälten i databasen
// Först när bokningen skickas blir de room_id, start_time och end_time (useConfirmBooking)
export type BookingChoice = {
  date: string
  startHour: number
  endHour: number
}

// Ett steg i stegindikatorn överst
export type StepItem = {
  number: number
  label: string
  status: 'done' | 'current' | 'upcoming'
}

// En knapp i tidslinjen
export type HourSlot = {
  hour: number
  timeText: string
  isPassed: boolean
  isChosen: boolean
}

// Ett val i listorna Från och Till
export type HourOption = {
  hour: number
  text: string
}

// Felen vid fälten i steg 1. Tom text = inget fel
export type ChoiceErrors = {
  date: string
  startHour: string
  endHour: string
}

// Vad som gick fel när bokningen skickades. '' = inget fel
export type ConfirmProblem = '' | 'loggedOut' | 'conflict' | 'serverError'

// Det som adressen sparar efter inloggningen. choice null = inget giltigt val, roomId 0 = inget rum.
// changeBookingId = bokningen som får en ny tid (Mina bokningar → Ändra tid), 0 = en ny bokning
export type BookingSearch = {
  choice: BookingChoice | null
  roomId: number
  changeBookingId: number
}
