// Öppnar och stänger dialogen "Är du säker?". Esc = nej

// Dialogen på sidan, eller null om den inte finns
const findDialog = (dialogId: string) => {
  const element = document.getElementById(dialogId)
  if (element instanceof HTMLDialogElement) {
    return element
  }
  return null
}

// Öppnar dialogen. Fokus börjar på nej-knappen
export const showDialog = (dialogId: string) => {
  const dialog = findDialog(dialogId)
  if (dialog !== null) {
    dialog.showModal()
  }
}

// Stänger dialogen
export const hideDialog = (dialogId: string) => {
  const dialog = findDialog(dialogId)
  if (dialog !== null) {
    dialog.close()
  }
}

// Flyttar fokus, till exempel till felrutan.
// Varför setTimeout: React måste rita färdigt först
export const focusElement = (elementId: string) => {
  const moveFocus = () => {
    const element = document.getElementById(elementId)
    if (element !== null) {
      element.focus()
    }
  }
  window.setTimeout(moveFocus, 0)
}
