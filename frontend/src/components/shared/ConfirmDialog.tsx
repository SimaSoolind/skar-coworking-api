// Dialogen "Är du säker?" på Mina bokningar och admin-sidorna
// Öppnas med showDialog i utils/shared/dialog.ts. Esc = nej, och fokus går tillbaka till knappen
type ConfirmDialogProps = {
  id: string
  title: string
  text: string
  cancelText: string
  confirmText: string
  onCancel: () => void
  onConfirm: () => void
}

// Nej-knappen står först, så att fokus börjar där
export const ConfirmDialog = (props: ConfirmDialogProps) => {
  const titleId = props.id + '-title'
  const textId = props.id + '-text'

  return (
    <dialog
      className="surface-card confirm-dialog"
      id={props.id}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={textId}
    >
      <h2 className="confirm-dialog__title" id={titleId}>
        {props.title}
      </h2>
      <p className="confirm-dialog__text" id={textId}>
        {props.text}
      </p>
      <div className="confirm-dialog__actions">
        <button className="btn btn--secondary" type="button" onClick={props.onCancel}>
          {props.cancelText}
        </button>
        <button className="btn btn--danger" type="button" onClick={props.onConfirm}>
          {props.confirmText}
        </button>
      </div>
    </dialog>
  )
}
