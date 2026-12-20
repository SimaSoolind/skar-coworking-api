// Rutan när listan är tom
import type { ReactNode } from 'react'

type EmptyBookingsProps = {
  text: string
  className: string
  children?: ReactNode
}

// className "empty-list--roomy" ger mer luft (admin)
// children = knappen under texten
export const EmptyBookings = (props: EmptyBookingsProps) => {
  return (
    <div className={props.className}>
      <p className="empty-list__text">{props.text}</p>
      {props.children}
    </div>
  )
}
