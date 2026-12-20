// Texterna på info-sidorna
import type { ArchitecturePart, DefenseLayer, InfoGroup, InfoPoint } from '../types/info.ts'

export const githubCodeLink = 'https://github.com/SimaSoolind/skar-coworking-api'
export const contactLink = 'https://www.linkedin.com/in/sima-soolind'

// Om projektet
export const aboutLead =
  'Skär Coworking är mitt slutprojekt i kursen Backend med Node.js. ' +
  'Här använder jag det jag har lärt mig i tre kurser: Node.js, Säker applikationslivscykel och AI för systemutveckling och test.'

export const aboutFeatures: InfoPoint[] = [
  { title: '', text: 'Visar vilka rum som är lediga den tid du väljer' },
  { title: '', text: 'Bokar, ändrar och avbokar dina egna bokningar' },
  { title: '', text: 'Hindrar dubbelbokningar – två personer kan aldrig boka samma tid' },
  { title: '', text: 'Låter admin hantera rum, användare och alla bokningar' },
]

export const architectureParts: ArchitecturePart[] = [
  { name: 'Frontend', tools: 'React + TypeScript' },
  { name: 'API', tools: 'Node.js + Express' },
  { name: 'Databas', tools: 'PostgreSQL + Redis' },
]

export const architectureText =
  'Frontend pratar bara med API:t. API:t kontrollerar inloggning och roll innan något läses från eller sparas i databasen. ' +
  'Redis sparar rumslistan en stund (cache) och skickar notiser mellan serverns kopior.'

// Backend med Node.js
export const nodeGroups: InfoGroup[] = [
  {
    title: 'REST-API',
    points: [
      { title: '', text: 'Express 5 och TypeScript: routes → controllers' },
      { title: '', text: 'CRUD för rum, bokningar och användare' },
      { title: '', text: 'Rätt statuskod för varje svar: 200, 201, 204, 400, 401, 403, 404 och 409' },
    ],
  },
  {
    title: 'Databas',
    points: [
      { title: '', text: 'PostgreSQL i Docker, uppkopplad med en pg Pool' },
      { title: '', text: 'Parametriserad SQL med $1 och $2' },
      { title: '', text: 'Krockkontroll i servern: samma rum kan inte bokas två gånger samma tid (409)' },
    ],
  },
  {
    title: 'Inloggning och roller',
    points: [
      { title: '', text: 'Lösenord sparas bara som bcrypt-hash' },
      { title: '', text: 'JWT i en httpOnly-cookie, med GET /me och POST /logout' },
      { title: '', text: 'Två roller: User och Admin. Bara ägaren eller Admin får ändra en bokning' },
    ],
  },
  {
    title: 'Prestanda och realtid',
    points: [
      { title: '', text: 'Redis-cache för rumslistan' },
      { title: '', text: 'Loggning med winston' },
      { title: '', text: 'Notiser i realtid med socket.io' },
      { title: '', text: 'Cluster: en kopia av servern per processorkärna, notiserna går via Redis-adaptern' },
    ],
  },
  {
    title: 'Postman och tester',
    points: [
      { title: '', text: '30 Postman-tester, ett per regel, med rätt och fel fall' },
      { title: '', text: 'vitest-tester för zod-reglerna: rum, bokningar och användare' },
      { title: '', text: 'Ett testskript som skriver ut socket.io-notiserna' },
    ],
  },
]

// Säkerhet: försvar i flera lager
export const defenseText = 'Försvar i flera lager (defense in depth): missar ett lager något, stoppar nästa lager det.'

export const defenseLayers: DefenseLayer[] = [
  {
    name: 'Lager 1 · Webbläsaren',
    text: 'Token ligger i en httpOnly-cookie som JavaScript inte kan läsa. SameSite=Strict skyddar mot CSRF.',
  },
  { name: 'Lager 2 · HTTP', text: 'helmet sätter säkra headers. Ett anrop får vara högst 100 kb.' },
  {
    name: 'Lager 3 · API',
    text: 'zod stoppar fel data (400). Sedan kontrolleras inloggning (401), roll (403) och ägare (403).',
  },
  {
    name: 'Lager 4 · Felhantering',
    text: 'Svaret visar aldrig SQL-fel eller stack trace. Fel inloggning ger samma text och tar lika lång tid.',
  },
  {
    name: 'Lager 5 · Databas',
    text: 'SQL med $1 och $2. CHECK stoppar fel roll, typ, kapacitet och tid. Databasen nås bara från servern.',
  },
]

export const securityPrinciples: InfoPoint[] = [
  {
    title: 'Secure by design',
    text: ' – säkerhetskrav och hotmodell (STRIDE) för varje user story innan koden skrivs. user_id kommer alltid från token, aldrig från det användaren skickar.',
  },
  {
    title: 'Secure by default',
    text: ' – nya konton blir User. Okända fält ger 400. Notiser kräver inloggning. Admin kan inte ta bort sitt eget konto.',
  },
  {
    title: 'Shift-left',
    text: ' – säkerheten kontrolleras redan när koden skrivs: hooks stoppar hemligheter, typer och lint körs efter varje ändring och npm audit letar sårbara paket.',
  },
]

// AI, tester och granskning
export const aiPoints: InfoPoint[] = [
  {
    title: 'AI som stöd',
    text: ' – hjälp med planering och checklistor, granskning och förklaring som en pedagog. Koden skriver jag själv.',
  },
  {
    title: 'Tester',
    text: ' – över 290 tester i frontend med vitest, tester för zod-reglerna i backend och 30 Postman-tester.',
  },
  {
    title: 'Granskning i lager',
    text: ' – typer, lint, tester och säkerhetsgranskning körs först. Sist läser jag och beslutar.',
  },
  {
    title: 'Hooks',
    text: ' – stoppar borttagna tester och hemligheter, och kör typkollen automatiskt efter varje ändring.',
  },
]

// Frontend med React
export const reactPoints: InfoPoint[] = [
  { title: 'Komponenter och egna hooks', text: ' – logiken ligger i hooks, komponenterna visar bara.' },
  { title: 'Context', text: ' – vem som är inloggad delas med alla sidor och sparas bara i minnet.' },
  { title: 'React Router', text: ' – egna sidor för Boka, Mina bokningar och Admin.' },
  { title: 'Tillgänglighet', text: ' – följer WCAG 2.2 nivå AA: tangentbord, skärmläsare och tydlig kontrast.' },
]

// Leverans – nästa steg
export const nextSteps: InfoPoint[] = [
  { title: 'Deploy', text: ' – appen ut på nätet med HTTPS.' },
  {
    title: 'CI-pipeline',
    text: ' – typer, lint, tester och npm audit vid varje push. Ett allvarligt fynd stoppar bygget.',
  },
  { title: 'OWASP ZAP', text: ' – testar den körande appen efter säkerhetshål (DAST).' },
  {
    title: 'Rate limiting',
    text: ' – servern stoppar för många inloggningsförsök (429). Frontend är redan förberedd.',
  },
]

// Integritet
export const privacyLead = 'Vi sparar så lite som möjligt – bara det som behövs för att du ska kunna boka.'

export const savedData: InfoPoint[] = [
  { title: '', text: 'Ditt användarnamn' },
  { title: '', text: 'En krypterad (hashad) version av ditt lösenord – aldrig själva lösenordet' },
  { title: '', text: 'Din roll: användare eller admin' },
  { title: '', text: 'Dina bokningar: rum, dag och tid' },
]

export const notSavedText = 'Inga namn, ingen e-post och inga telefonnummer.'
export const removeAccountText = 'Du kan be admin ta bort ditt konto. Då tas också dina bokningar bort.'

// Tillgänglighet
export const accessibilityLead = 'Skär Coworking följer WCAG 2.2 nivå AA.'

export const accessibilityPoints: InfoPoint[] = [
  { title: 'Kontrast', text: ' – all text har minst 4.5:1 mot bakgrunden, stor text och ikoner minst 3:1.' },
  { title: 'Tangentbord', text: ' – allt går att använda utan mus, och fokus syns alltid.' },
  { title: 'Skärmläsare', text: ' – rubriker, etiketter och meddelanden läses upp.' },
  {
    title: 'Minskad rörelse',
    text: ' – har du valt det i ditt system stängs animationer, rullande text och video av.',
  },
]

export const problemText = 'Kontakta oss, så rättar vi det.'
