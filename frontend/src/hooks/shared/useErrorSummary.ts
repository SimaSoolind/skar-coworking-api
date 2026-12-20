// Felrutan överst i ett formulär: rubrik, en rad per fel och fokus
import { useEffect, useState } from 'react'
import type { SummaryContent } from '../../types/account-form.ts'

// Ingen ruta: tom rubrik
const noSummary: SummaryContent = { title: '', lines: [], detail: '', isAlert: false }

// Fokus flyttas hit varje gång rutan visas
export const useErrorSummary = () => {
  const [content, setContent] = useState(noSummary)

  // Varför useEffect: rutan måste finnas på sidan innan den kan få fokus
  useEffect(() => {
    if (content.title === '') {
      return
    }
    const summaryBox = document.getElementById('error-summary')
    if (summaryBox !== null) {
      summaryBox.focus()
    }
  }, [content])

  // Visar rutan
  const showSummary = (newContent: SummaryContent) => {
    setContent(newContent)
  }

  // Tar bort rutan
  const clearSummary = () => {
    setContent(noSummary)
  }

  // Klick på en rad i rutan flyttar fokus till fältet
  const focusField = (fieldId: string) => {
    const field = document.getElementById(fieldId)
    if (field !== null) {
      field.focus()
    }
  }

  // role="alert" gör att skärmläsaren läser upp rutan direkt.
  // Används vid för många försök och när ett rum inte kunde sparas
  let role: 'alert' | undefined = undefined
  if (content.isAlert) {
    role = 'alert'
  }

  const hasLines = content.lines.length > 0

  return {
    title: content.title,
    lines: content.lines,
    hasLines,
    detail: content.detail,
    role,
    showSummary,
    clearSummary,
    focusField,
  }
}
