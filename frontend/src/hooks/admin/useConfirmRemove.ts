// Ta bort på adminsidorna: frågar först i dialogen, sedan skickas DELETE
import { useState } from 'react'
import { adminAlertId, adminDialogId, adminHeadingId } from '../../texts/adminTexts.ts'
import { focusElement, hideDialog, showDialog } from '../../utils/shared/dialog.ts'
import { useShowError } from '../shared/useShowError.ts'

// Funktionen som skickar DELETE till servern
type RemoveById = (itemId: number) => Promise<void>
// Funktionen som tar bort raden ur listan
type OnRemoved = (itemId: number) => void

// Sparar vilken rad som ska bort tills du svarar Ja eller Nej
export const useConfirmRemove = (removeById: RemoveById, onRemoved: OnRemoved) => {
  const [chosenId, setChosenId] = useState(0)
  const [question, setQuestion] = useState('')
  const [removeError, setRemoveError] = useState('')
  const [isSending, setIsSending] = useState(false)
  const showRemoveError = useShowError(setRemoveError)

  // Öppnar dialogen med frågan, till exempel "Ta bort Holmen?"
  const askRemove = (itemId: number, questionText: string) => {
    setChosenId(itemId)
    setQuestion(questionText)
    showDialog(adminDialogId)
  }

  // Nej: dialogen stängs. Webbläsaren flyttar fokus tillbaka till knappen
  const cancelRemove = () => {
    hideDialog(adminDialogId)
  }

  // Ja: servern svarar 204. Fokus till rubriken, eller till felrutan vid fel
  const confirmRemove = async () => {
    const hasNothingChosen = chosenId === 0
    if (hasNothingChosen || isSending) {
      return
    }
    hideDialog(adminDialogId)
    setIsSending(true)
    setRemoveError('')
    try {
      await removeById(chosenId)
      onRemoved(chosenId)
      focusElement(adminHeadingId)
    } catch (error) {
      showRemoveError(error)
      focusElement(adminAlertId)
    }
    setIsSending(false)
  }

  // Tar bort felrutan, till exempel när ett formulär öppnas
  const clearRemoveError = () => {
    setRemoveError('')
  }

  return {
    question,
    removeError,
    askRemove,
    cancelRemove,
    confirmRemove,
    clearRemoveError,
  }
}
