// Låtsas-dialog: jsdom saknar showModal och close på HTMLDialogElement
import { afterEach, beforeEach, vi } from 'vitest'
import type { Mock } from 'vitest'

export type DialogStub = {
  showModal: Mock
  close: Mock
}

// Anropas överst i en describe. Sätter in låtsas-funktionerna före varje test och återställer efter
export const useDialogStub = (): DialogStub => {
  const stub: DialogStub = { showModal: vi.fn(), close: vi.fn() }
  const originalShowModal = HTMLDialogElement.prototype.showModal
  const originalClose = HTMLDialogElement.prototype.close

  beforeEach(() => {
    stub.showModal.mockClear()
    stub.close.mockClear()
    // Varför "as unknown as": låtsas-funktionen har inte samma typ som den riktiga
    HTMLDialogElement.prototype.showModal = stub.showModal as unknown as () => void
    HTMLDialogElement.prototype.close = stub.close as unknown as () => void
  })

  afterEach(() => {
    HTMLDialogElement.prototype.showModal = originalShowModal
    HTMLDialogElement.prototype.close = originalClose
  })

  return stub
}
