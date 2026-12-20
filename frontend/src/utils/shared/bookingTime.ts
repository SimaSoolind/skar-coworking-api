// Formuläret har din lokala tid. Servern vill ha ISO-tid med Z (Londontid)

const millisecondsPerMinute = 60000

// "2026-12-20T09:00" blir "2026-12-20T08:00:00.000Z". Tomt skickas tomt
export const toIsoTime = (localTime: string) => {
  if (localTime === '') {
    return ''
  }
  const time = new Date(localTime)
  return time.toISOString()
}

// ISO-tid från servern blir "2026-12-20T09:00", din lokala tid.
// getTimezoneOffset säger hur många minuter Londontid skiljer från din tid (-60 i Sverige på vintern)
export const toLocalInputTime = (isoTime: string) => {
  const time = new Date(isoTime)
  const offset = time.getTimezoneOffset() * millisecondsPerMinute
  const localTime = new Date(time.getTime() - offset)
  const localText = localTime.toISOString()
  return localText.slice(0, 16)
}
