// Tester för useErrorSummary: innehåll, role alert och fokus
import { describe, expect, it } from 'vitest'
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { useErrorSummary } from '../../src/hooks/shared/useErrorSummary'

const lines = [{ fieldId: 'username', text: 'Fyll i ditt användarnamn.' }]

// En liten sida som har rutan och ett fält, så att fokus går att kontrollera
const SummaryTestPage = () => {
  const summary = useErrorSummary()
  return (
    <div>
      <input id="username" aria-label="Användarnamn" />
      <button
        type="button"
        onClick={() => {
          summary.showSummary({ title: 'Det finns 1 fel', lines, detail: '', isAlert: false })
        }}
      >
        Visa
      </button>
      <button
        type="button"
        onClick={() => {
          summary.focusField('username')
        }}
      >
        Till fältet
      </button>
      {summary.title && (
        <div id="error-summary" tabIndex={-1}>
          {summary.title}
        </div>
      )}
    </div>
  )
}

describe('useErrorSummary', () => {
  it('Givet start När hooken startar Så är rubriken tom och ingen role finns', () => {
    const hook = renderHook(() => useErrorSummary())

    expect(hook.result.current.title).toBe('')
    expect(hook.result.current.lines).toEqual([])
    expect(hook.result.current.role).toBeUndefined()
  })

  it('Givet showSummary med isAlert false När den körs Så visas innehållet utan role alert', () => {
    const hook = renderHook(() => useErrorSummary())

    act(() => {
      hook.result.current.showSummary({ title: 'Det finns 1 fel', lines, detail: '', isAlert: false })
    })

    expect(hook.result.current.title).toBe('Det finns 1 fel')
    expect(hook.result.current.lines).toEqual(lines)
    expect(hook.result.current.role).toBeUndefined()
  })

  it('Givet showSummary med isAlert true När den körs Så blir role alert', () => {
    const hook = renderHook(() => useErrorSummary())

    act(() => {
      hook.result.current.showSummary({ title: 'För många försök', lines: [], detail: 'Detalj', isAlert: true })
    })

    expect(hook.result.current.role).toBe('alert')
    expect(hook.result.current.detail).toBe('Detalj')
  })

  it('Givet visad ruta När clearSummary körs Så blir rubriken tom', () => {
    const hook = renderHook(() => useErrorSummary())
    act(() => {
      hook.result.current.showSummary({ title: 'Det finns 1 fel', lines, detail: '', isAlert: false })
    })

    act(() => {
      hook.result.current.clearSummary()
    })

    expect(hook.result.current.title).toBe('')
  })

  it('Givet showSummary När rutan har ritats Så har den fokus', () => {
    render(<SummaryTestPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Visa' }))

    expect(document.getElementById('error-summary')).toHaveFocus()
  })

  it('Givet focusField När den körs med fältets id Så får fältet fokus', () => {
    render(<SummaryTestPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Till fältet' }))

    expect(screen.getByLabelText('Användarnamn')).toHaveFocus()
  })
})
