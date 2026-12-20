// Flikarna Kommande och Tidigare på sidan Mina bokningar
import type { KeyboardEvent } from 'react'
import * as myBookingsTexts from '../../texts/myBookingsTexts.ts'
import type { BookingTabItem, BookingTabName } from '../../types/my-bookings.ts'

type BookingTabButtonProps = {
  tab: BookingTabItem
  onChoose: (tabName: BookingTabName) => void
}

// En flik. Den valda fliken har aria-selected="true"
const BookingTabButton = (props: BookingTabButtonProps) => {
  const chooseThisTab = () => {
    props.onChoose(props.tab.name)
  }

  return (
    <button
      className="booking-tab"
      type="button"
      role="tab"
      id={props.tab.id}
      aria-selected={props.tab.isSelected}
      aria-controls={myBookingsTexts.bookingsPanelId}
      tabIndex={props.tab.tabIndex}
      onClick={chooseThisTab}
    >
      {props.tab.label}
    </button>
  )
}

type BookingTabsProps = {
  tabs: BookingTabItem[]
  onChoose: (tabName: BookingTabName) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}

// Raden med flikar. Piltangenterna, Home och End byter flik (moveTabFocus i useBookingTabs)
export const BookingTabs = (props: BookingTabsProps) => {
  return (
    <div
      className="booking-tabs"
      role="tablist"
      aria-label={myBookingsTexts.bookingTabsLabel}
      onKeyDown={props.onKeyDown}
    >
      {props.tabs.map((tab) => (
        <BookingTabButton key={tab.id} tab={tab} onChoose={props.onChoose} />
      ))}
    </div>
  )
}
