// Texterna i Logga in och Skapa konto

export const emptyUsernameText = 'Fyll i ditt användarnamn.'
export const emptyPasswordText = 'Fyll i ditt lösenord.'
export const loginFailedTitle = 'Det gick inte att logga in'
export const registerFailedTitle = 'Det gick inte att skapa kontot'
export const tooManyAttemptsDetail = 'Dina uppgifter finns kvar i formuläret.'
export const somethingWentWrongText = 'Något gick fel'
export const showPasswordText = 'Visa lösenord'
export const hidePasswordText = 'Dölj lösenord'
export const passwordHintText = 'Minst 12 tecken, högst 72. Gärna en mening du kommer ihåg.'

// Logga in
export const loginTitle = 'Välkommen tillbaka'
export const loginLead = 'Logga in för att boka och se dina bokningar.'
export const loginButtonText = 'Logga in'
export const loginSendingText = 'Loggar in…'
export const loggedInTitle = 'Du är inloggad'
export const loggedInText = 'Skickar dig vidare till Mina bokningar…'
export const goToBookingsText = 'Gå till Mina bokningar'
// Kom man från sidan Boka går man tillbaka dit
export const backToBookingText = 'Skickar dig tillbaka till bokningen…'
export const goBackToBookingText = 'Gå tillbaka till bokningen'
export const noAccountQuestion = 'Har du inget konto?'

// Skapa konto
export const registerTitle = 'Skapa ditt konto'
export const registerButtonText = 'Skapa konto'
export const registerSendingText = 'Skapar konto…'
export const accountCreatedTitle = 'Kontot är skapat'
export const bookRoomText = 'Boka ett rum'
export const haveAccountQuestion = 'Har du redan ett konto?'

// Styrkemätaren
export const weakStrengthText = 'Styrka: Svagt – gör lösenordet längre.'
export const okayStrengthText = 'Styrka: Okej – några ord till gör det starkare.'
export const strongStrengthText = 'Styrka: Starkt lösenord.'
export const emptyStrengthText = 'Styrkan visas när du skriver.'

// Texten i rutan när kontot är skapat
export const getWelcomeText = (username: string) => {
  return 'Välkommen, ' + username + '! Du är inloggad och kan boka ett rum direkt.'
}
