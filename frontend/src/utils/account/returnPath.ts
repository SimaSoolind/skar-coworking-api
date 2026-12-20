// Vart du kommer efter Logga in: tillbaka till bokningen, annars Mina bokningar.
// Bara adresser som börjar med "/book?" godtas. Då kan ingen skicka dig till en annan webbplats
export const getReturnPath = (returnValue: string | null) => {
  if (returnValue === null) {
    return '/bookings'
  }
  const isBookingPath = returnValue.startsWith('/book?')
  if (isBookingPath) {
    return returnValue
  }
  return '/bookings'
}
