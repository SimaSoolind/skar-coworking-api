// Texterna på sidan Boka
import { tryAgainText } from './commonTexts.ts'
import { getRoomDescription } from './roomDescriptions.ts'
import { findRoomName, getCapacityText, getRoomTypeText } from './roomTexts.ts'
import type { BookingStepName, ConfirmProblem, StepItem } from '../types/booking-flow.ts'
import type { Room } from '../types/room.ts'
import type { TypeOption } from '../types/room-filter.ts'

export const bookingTitle = 'Boka ett rum'
export const bookingLead = 'Välj dag och tid. Sedan ser du vilka rum som passar.'
export const bookingStepsLabel = 'Bokningssteg'
export const stepDoneText = ' (klar)'

// Id som får fokus: rubriken i varje steg och felrutan
export const stepHeadingId = 'step-heading'
export const bookingAlertId = 'booking-alert'

// Steg 1
export const timeStepTitle = 'Dag och tid'
export const timelineTitle = 'Eller välj i tidslinjen'
export const timelineHelp = 'Klicka på starttid och sluttid – eller använd piltangenterna och Enter.'
export const openingHoursText = 'Öppet 07:00–19:00 alla dagar.'
export const showRoomsText = 'Visa rum'
export const dateLabel = 'Datum'
export const startHourLabel = 'Från'
export const endHourLabel = 'Till'
export const emptyDateText = 'Välj ett datum.'
export const passedTimeText = 'Du kan inte boka en tid som redan har passerat.'
export const endBeforeStartText = 'Sluttiden måste vara efter starttiden.'

// Steg 2
export const yourChoiceText = 'Ditt val'
export const changeTimeText = 'Ändra dag och tid'
export const changeShortText = 'Ändra'
export const loadingRoomsText = 'Hämtar rummen…'
export const noRoomsTitle = 'Inga rum passar filtret.'
export const noRoomsText = 'Välj en annan typ.'
export const showAllRoomsText = 'Visa alla rum'
export const chooseText = 'Välj'
export const roomTypeLegend = 'Typ av rum'

// Steg 3
export const confirmTitle = 'Stämmer det här?'
export const confirmButtonText = 'Bekräfta bokning'
export const changeText = 'Ändra'
export const notLoggedInTitle = 'Logga in för att bekräfta. Ditt val sparas.'
export const notLoggedInText = 'Du kommer tillbaka hit när du har loggat in.'
export const loginText = 'Logga in'
export const registerText = 'Skapa konto'
export const loggedOutTitle = 'Du har blivit utloggad. Logga in igen, så sparas ditt val.'
export const loginAgainText = 'Logga in igen'
export const serverErrorTitle = 'Bokningen är inte gjord. Ditt val finns kvar.'
export const conflictTitle = 'Någon hann boka rummet före dig'
export const otherRoomText = 'Välj ett annat rum'

// Steg 4
export const doneTitle = 'Klart! Ditt rum är bokat.'
export const doneText = 'Du hittar bokningen under ”Mina bokningar”.'
export const showMyBookingsText = 'Visa mina bokningar'
export const bookAnotherText = 'Boka ett till'

// Filtret i steg 2
export const bookingTypeOptions: TypeOption[] = [
  { label: 'Alla', value: 'all' },
  { label: 'Konferensrum', value: 'conference' },
  { label: 'Arbetsplatser', value: 'workspace' },
]

const stepLabels = ['Dag och tid', 'Rum', 'Bekräfta']
const stepNames: BookingStepName[] = ['time', 'room', 'confirm']

// Stegen överst: klara steg före det aktuella. När bokningen är klar är alla tre klara
export const getBookingSteps = (currentStep: BookingStepName) => {
  const currentIndex = stepNames.indexOf(currentStep)
  const isBookingDone = currentStep === 'done'
  const steps: StepItem[] = []
  for (let stepIndex = 0; stepIndex < stepLabels.length; stepIndex++) {
    let status: StepItem['status'] = 'upcoming'
    if (isBookingDone || stepIndex < currentIndex) {
      status = 'done'
    } else if (stepIndex === currentIndex) {
      status = 'current'
    }
    const step: StepItem = {
      number: stepIndex + 1,
      label: stepLabels[stepIndex],
      status: status,
    }
    steps.push(step)
  }
  return steps
}

// Texten ovanför stegstapeln på mobil: "Steg 1 av 3 · Dag och tid", eller "Alla steg klara" efter bokningen
export const getStepProgressText = (currentStep: BookingStepName) => {
  if (currentStep === 'done') {
    return 'Alla steg klara'
  }
  const stepIndex = stepNames.indexOf(currentStep)
  const stepNumber = stepIndex + 1
  return 'Steg ' + stepNumber + ' av 3 · ' + stepLabels[stepIndex]
}

// Etiketten på tidslinjen: "Tidslinje mån 16 nov"
export const getTimelineLabel = (dayText: string) => {
  return 'Tidslinje ' + dayText
}

// Rubriken i steg 2: "Rum för mån 16 nov, 09:00–11:00"
export const getRoomsTitle = (choiceText: string) => {
  return 'Rum för ' + choiceText
}

// Knappens namn för skärmläsare: "Välj Holmen"
export const getChooseRoomLabel = (roomName: string) => {
  return 'Välj ' + roomName
}

// "Holmen · mån 16 nov, 09:00–11:00 · upp till 8 personer"
export const getSummaryText = (room: Room, timeText: string) => {
  const capacityText = getCapacityText(room.capacity).toLowerCase()
  return room.name + ' · ' + timeText + ' · ' + capacityText
}

// "Konferensrum · Stor skärm och whiteboard."
export const getRoomDetailText = (room: Room) => {
  const typeText = getRoomTypeText(room.type)
  const description = getRoomDescription(room.id)
  return typeText + ' · ' + description
}

// Kvittot. timeText kommer från serverns svar
export const getReceiptText = (rooms: Room[], roomId: number, timeText: string) => {
  const bookedRoom = rooms.find((room) => room.id === roomId)
  if (bookedRoom !== undefined) {
    return getSummaryText(bookedRoom, timeText)
  }
  const roomName = findRoomName(rooms, roomId)
  return roomName + ' · ' + timeText
}

// Rubriken i felrutan i steg 3. Tom text = inget fel
export const getProblemTitle = (problem: ConfirmProblem) => {
  if (problem === 'loggedOut') {
    return loggedOutTitle
  }
  if (problem === 'conflict') {
    return conflictTitle
  }
  if (problem === 'serverError') {
    return serverErrorTitle
  }
  return ''
}

// Efter serverfel heter knappen "Försök igen"
export const getConfirmText = (problem: ConfirmProblem) => {
  if (problem === 'serverError') {
    return tryAgainText
  }
  return confirmButtonText
}

// Knappen Ändra ser olika ut om man kan bekräfta eller inte
export const getChangeButtonClass = (isLoggedIn: boolean) => {
  if (isLoggedIn) {
    return 'btn btn--secondary'
  }
  return 'btn btn--ghost'
}
