// Dialogen Avboka på sidan Mina bokningar
import * as myBookingsTexts from '../../texts/myBookingsTexts.ts'
import { ConfirmDialog } from '../shared/ConfirmDialog.tsx'

type CancelBookingDialogProps = {
  questionText: string
  onCancel: () => void
  onConfirm: () => void
}

// Frågar "Vill du avboka …?" med knapparna Nej och Ja
export const CancelBookingDialog = (props: CancelBookingDialogProps) => {
  return (
    <ConfirmDialog
      id={myBookingsTexts.cancelDialogId}
      title={props.questionText}
      text={myBookingsTexts.cancelDialogText}
      cancelText={myBookingsTexts.keepBookingText}
      confirmText={myBookingsTexts.confirmCancelText}
      onCancel={props.onCancel}
      onConfirm={props.onConfirm}
    />
  )
}
