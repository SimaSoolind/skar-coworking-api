// Rubriken överst på en admin-sida
import type { ReactNode } from 'react'
import { adminHeadingId } from '../../texts/adminTexts.ts'

type AdminHeadingProps = {
  title: string
  text: string
  children?: ReactNode
}

// children = knappen till höger, till exempel Lägg till rum
export const AdminHeading = (props: AdminHeadingProps) => {
  return (
    <div className="admin-heading">
      <div className="page-heading">
        <h1 id={adminHeadingId} tabIndex={-1}>
          {props.title}
        </h1>
        {props.text && <p className="page-heading__text">{props.text}</p>}
      </div>
      {props.children}
    </div>
  )
}
