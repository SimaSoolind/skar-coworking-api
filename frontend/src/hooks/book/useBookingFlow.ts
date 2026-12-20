// Logiken för sidan Boka: vilket steg som syns
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useLocation } from 'react-router'
import * as bookingTexts from '../../texts/bookingTexts.ts'
import type { BookingStepName } from '../../types/booking-flow.ts'
import {
  getChangeSearchText,
  getChoicePath,
  getStartStep,
  readBookingSearch,
} from '../../utils/shared/bookingSearch.ts'
import { useAuth } from '../shared/useAuth.ts'
import { useConfirmBooking } from './useConfirmBooking.ts'
import { useFocusRequest } from '../shared/useFocusRequest.ts'
import { useRoomChoice } from './useRoomChoice.ts'
import { useTimeChoice } from './useTimeChoice.ts'

// Styr de fyra stegen: tid, rum, bekräfta och klart.
// Valen sparas i useTimeChoice, useRoomChoice och useConfirmBooking
export const useBookingFlow = () => {
  const auth = useAuth()
  const location = useLocation()
  // Valet i adressen finns kvar efter inloggningen
  const savedSearch = readBookingSearch(location.search)
  const timeStep = useTimeChoice(savedSearch.choice)
  const roomStep = useRoomChoice(savedSearch.roomId, timeStep.choiceText)
  const confirmStep = useConfirmBooking(roomStep.rooms)
  const startStep = getStartStep(savedSearch)
  const [step, setStep] = useState<BookingStepName>(startStep)
  const requestFocus = useFocusRequest()
  // 0 = ny bokning. Annars id för bokningen som får ny tid
  const [changeBookingId, setChangeBookingId] = useState(savedSearch.changeBookingId)

  // Byter steg. Fokus går till stegets rubrik
  const goToStep = (newStep: BookingStepName) => {
    setStep(newStep)
    requestFocus(bookingTexts.stepHeadingId)
  }

  // Inget rum i steg 3 (till exempel fel id i adressen): visa steg 2
  let shownStep = step
  const hasNoRoom = roomStep.chosenRoom === undefined
  if (step === 'confirm' && hasNoRoom) {
    shownStep = 'room'
  }

  // Knappen Visa rum i steg 1: bara om tiden är rätt
  const showRooms = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const isChoiceOk = timeStep.checkChoice()
    if (isChoiceOk) {
      goToStep('room')
    }
  }

  // Ett rum i steg 2: gå till steg 3
  const chooseRoom = (newRoomId: number) => {
    roomStep.chooseRoomId(newRoomId)
    confirmStep.clearProblem()
    goToStep('confirm')
  }

  // Tillbaka till steg 1
  const changeTime = () => {
    confirmStep.clearProblem()
    goToStep('time')
  }

  // Tillbaka till steg 2, till exempel efter en krock
  const changeRoom = () => {
    confirmStep.clearProblem()
    goToStep('room')
  }

  // Knappen Bekräfta bokning. Två klick skickar bara en bokning
  const confirmBooking = async () => {
    if (confirmStep.isSending) {
      return
    }
    const isBooked = await confirmStep.sendBooking(roomStep.roomId, timeStep.choice, changeBookingId)
    if (isBooked) {
      goToStep('done')
    } else {
      requestFocus(bookingTexts.bookingAlertId)
    }
  }

  // Boka ett till: börjar om från steg 1
  const bookAnother = () => {
    timeStep.startOver()
    roomStep.startOver()
    confirmStep.startOver()
    setChangeBookingId(0)
    goToStep('time')
  }

  // Adressen hit igen efter inloggningen. encodeURIComponent gör att ? och & får plats i adressen
  const choicePath = getChoicePath(timeStep.choice, roomStep.roomId)
  const changeText = getChangeSearchText(changeBookingId)
  const returnPath = choicePath + changeText
  const loginPath = '/login?return=' + encodeURIComponent(returnPath)
  // Inte inloggad: visa Logga in. Utloggad mitt i (401) har en egen felruta
  const isNotLoggedIn = !auth.isChecking && !auth.isLoggedIn && !confirmStep.isLoggedOut
  const canConfirm = auth.isLoggedIn && !confirmStep.hasConflict

  const isTimeStep = shownStep === 'time'
  const isRoomStep = shownStep === 'room'
  const isConfirmStep = shownStep === 'confirm'
  const isDoneStep = shownStep === 'done'
  const steps = bookingTexts.getBookingSteps(shownStep)
  const progressText = bookingTexts.getStepProgressText(shownStep)

  return {
    isTimeStep,
    isRoomStep,
    isConfirmStep,
    isDoneStep,
    steps,
    progressText,
    timeStep,
    roomStep,
    confirmStep,
    isLoggedIn: auth.isLoggedIn,
    isNotLoggedIn,
    canConfirm,
    loginPath,
    showRooms,
    chooseRoom,
    changeTime,
    changeRoom,
    confirmBooking,
    bookAnother,
  }
}
