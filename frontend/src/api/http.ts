// Alla anrop går härifrån till min backend (src/app.ts)

type HttpError = Error & { status: number }

type ErrorBody = { error?: string }

const somethingWentWrongText = 'Något gick fel'

// Samma som src/utils/http-error.ts
export const httpError = (status: number, message: string) => {
  // as HttpError: vi lovar TypeScript att status läggs till på nästa rad
  const error = new Error(message) as HttpError
  error.status = status
  return error
}

// Läser { error } från src/middleware/error-handler.ts
const readErrorText = async (response: Response) => {
  try {
    const errorBody: ErrorBody = await response.json()
    return errorBody.error ?? somethingWentWrongText
  } catch (error) {
    console.error(error)
    return somethingWentWrongText
  }
}

// Webbläsaren skickar cookien själv. Utan body blir JSON.stringify undefined, och då skickas ingen body
export const sendRequest = async (path: string, method: string, body?: object) => {
  let response: Response
  try {
    response = await fetch('/api' + path, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch (error) {
    // Servern svarar inte: status 0
    console.error(error)
    throw httpError(0, somethingWentWrongText)
  }

  if (response.ok) {
    return response
  }
  // Vid 500 visas inga detaljer, så ingen ser SQL-fel (SAL F5)
  const isServerError = response.status >= 500
  if (isServerError) {
    throw httpError(response.status, somethingWentWrongText)
  }
  const errorText = await readErrorText(response)
  throw httpError(response.status, errorText)
}

// Ger felets statuskod. 0 = servern svarade inte alls
export const getErrorStatus = (error: unknown) => {
  const hasStatus = error instanceof Error && 'status' in error
  if (hasStatus) {
    return Number(error.status)
  }
  return 0
}

// Texten som användaren ser
export const getErrorMessage = (error: unknown) => {
  const status = getErrorStatus(error)
  if (status === 0) {
    return somethingWentWrongText
  }
  if (error instanceof Error) {
    return error.message
  }
  return somethingWentWrongText
}
