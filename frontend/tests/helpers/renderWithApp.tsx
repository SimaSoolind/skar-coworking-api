// Visar en komponent med inloggningsläget och routern runt sig
import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AuthProvider } from '../../src/context/AuthProvider'

export const renderWithApp = (ui: ReactElement, startPath: string) => {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[startPath]}>{ui}</MemoryRouter>
    </AuthProvider>,
  )
}
