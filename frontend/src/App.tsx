// Appen: inloggningen, sidhuvudet, sidfoten och vilken sida som visas på vilken adress
import { BrowserRouter, Route, Routes } from 'react-router'
import { SiteFooter } from './components/layout/SiteFooter.tsx'
import { PageHeader } from './components/layout/PageHeader.tsx'
import { AuthProvider } from './context/AuthProvider.tsx'
import { AboutPage } from './pages/AboutPage.tsx'
import { AccessibilityPage } from './pages/AccessibilityPage.tsx'
import { AdminOverviewPage } from './pages/AdminOverviewPage.tsx'
import { AdminRoomsPage } from './pages/AdminRoomsPage.tsx'
import { AdminUsersPage } from './pages/AdminUsersPage.tsx'
import { BookPage } from './pages/BookPage.tsx'
import { BookingsPage } from './pages/BookingsPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { PrivacyPage } from './pages/PrivacyPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'
import { RoomsPage } from './pages/RoomsPage.tsx'

// Kopplar adresserna till sidorna, som router.get i backend
const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PageHeader />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/book" element={<BookPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
          <Route path="/admin" element={<AdminOverviewPage />} />
          <Route path="/admin/rooms" element={<AdminRoomsPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
        </Routes>
        <SiteFooter />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
