// Kortet runt Logga in och Skapa konto
import type { ReactNode } from 'react'

type AccountCardProps = {
  children: ReactNode
}

// Sidans innehåll ligger i <main id="main">. Hopplänken "Till innehållet" hoppar hit
export const AccountCard = (props: AccountCardProps) => {
  return (
    <main id="main" className="account-page" data-context="app">
      <div className="account-card">{props.children}</div>
    </main>
  )
}
