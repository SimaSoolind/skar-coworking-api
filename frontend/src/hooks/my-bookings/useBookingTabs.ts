// Flikarna Kommande och Tidigare. De går att byta med musen och med tangenterna
import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import * as myBookingsTexts from '../../texts/myBookingsTexts.ts'
import type { BookingTabItem, BookingTabName } from '../../types/my-bookings.ts'

// Vänster och höger byter flik, Home = första, End = sista. '' = ingen flik
const getTabForKey = (key: string, currentTab: BookingTabName): BookingTabName | '' => {
  if (key === 'Home') {
    return 'upcoming'
  }
  if (key === 'End') {
    return 'past'
  }
  const isArrowKey = key === 'ArrowLeft' || key === 'ArrowRight'
  if (!isArrowKey) {
    return ''
  }
  if (currentTab === 'upcoming') {
    return 'past'
  }
  return 'upcoming'
}

// Den valda fliken nås med Tab (0). Den andra nås bara med piltangenterna (-1)
const getTabIndex = (isSelected: boolean) => {
  if (isSelected) {
    return 0
  }
  return -1
}

// "tab-upcoming" eller "tab-past"
const getTabId = (name: BookingTabName) => {
  if (name === 'past') {
    return myBookingsTexts.pastTabId
  }
  return myBookingsTexts.upcomingTabId
}

// En flik, klar att visa
const buildTab = (name: BookingTabName, label: string, selectedTab: BookingTabName): BookingTabItem => {
  const isSelected = name === selectedTab
  const id = getTabId(name)
  const tabIndex = getTabIndex(isSelected)
  return { id, name, label, isSelected, tabIndex }
}

// Vilken flik som är vald. Antalet bokningar syns först när listan är hämtad
export const useBookingTabs = (upcomingCount: number, pastCount: number, hasCount: boolean) => {
  const [selectedTab, setSelectedTab] = useState<BookingTabName>('upcoming')

  const upcomingLabel = myBookingsTexts.getTabLabel(myBookingsTexts.upcomingTabText, upcomingCount, hasCount)
  const pastLabel = myBookingsTexts.getTabLabel(myBookingsTexts.pastTabText, pastCount, hasCount)
  const upcomingTab = buildTab('upcoming', upcomingLabel, selectedTab)
  const pastTab = buildTab('past', pastLabel, selectedTab)
  const tabs = [upcomingTab, pastTab]

  // Klick på en flik
  const chooseTab = (tabName: BookingTabName) => {
    setSelectedTab(tabName)
  }

  // Piltangenterna byter flik och flyttar fokus
  const moveTabFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    const newTab = getTabForKey(event.key, selectedTab)
    if (newTab === '') {
      return
    }
    event.preventDefault()
    setSelectedTab(newTab)
    const newTabId = getTabId(newTab)
    const newTabButton = document.getElementById(newTabId)
    if (newTabButton !== null) {
      newTabButton.focus()
    }
  }

  const selectedTabId = getTabId(selectedTab)
  const isUpcomingTab = selectedTab === 'upcoming'
  const isPastTab = selectedTab === 'past'

  return {
    tabs,
    selectedTabId,
    isUpcomingTab,
    isPastTab,
    chooseTab,
    moveTabFocus,
  }
}
