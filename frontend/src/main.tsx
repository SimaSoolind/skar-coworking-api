// Startar React i <div id="root"> i index.html
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/anton/400.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/400-italic.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import '@fontsource/onest/400.css'
import '@fontsource/onest/600.css'
import './styles/tokens.css'
import './styles/components.css'
import './styles/global.css'
import './styles/layout.css'
import './styles/home.css'
import './styles/rooms.css'
import './styles/account.css'
import './styles/booking.css'
import './styles/my-bookings.css'
import './styles/admin.css'
import './styles/info.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
