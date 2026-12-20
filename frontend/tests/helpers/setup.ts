// Körs före alla tester
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Tar bort sidan från förra testet, så att varje test börjar tomt
afterEach(() => {
  cleanup()
})
