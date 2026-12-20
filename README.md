# Skär Coworking – API för rumsbokning

Jag har byggt ett REST-API för ett coworking-kontor i skärgården.
Man skapar ett konto, loggar in och bokar en arbetsplats eller ett konferensrum.
Admin bestämmer över rummen och användarna. När en bokning ändras kommer en notis direkt.

**Teknik:** Node.js 24 · Express 5 · TypeScript (strict) · PostgreSQL 17 · Redis · socket.io · zod · bcrypt · JWT · Winston · vitest

**Publik adress:** https://skar-coworking-api.onrender.com (API och frontend på samma adress)

**Frontend:** React-gränssnittet ligger i [`frontend/`](frontend/README.md). Läs mer i [Frontend](#frontend).

---

## Innehåll

1. [Vad API:t kan](#vad-apit-kan)
2. [Kom igång](#kom-igång)
3. [Testkonton](#testkonton)
4. [API-dokumentation](#api-dokumentation)
5. [Notiser i realtid](#notiser-i-realtid)
6. [Lastbalansering](#lastbalansering)
7. [Säkerhet](#säkerhet)
8. [Tester](#tester)
9. [Frontend](#frontend)
10. [Publicerad på Render](#publicerad-på-render)
11. [Karta över projektet](#karta-över-projektet)

---

## Vad API:t kan

| Område | Med ord |
|--------|---------|
| Konto | Man registrerar sig och loggar in. Lösenordet sparas aldrig som text, bara som en bcrypt-hash. Inloggningen ger en JWT (token). |
| Roller | Det finns två roller: `User` och `Admin`. Admin bestämmer över rum och användare. |
| Rum | Alla får titta på rummen. Bara Admin får skapa, ändra och ta bort. |
| Bokningar | Den som är inloggad får boka. Om tiden krockar blir svaret 409. En User ser och ändrar bara sina egna bokningar. |
| Cache | Listan med rum sparas i Redis i 60 sekunder, så att databasen slipper svara varje gång. När ett rum ändras töms listan. |
| Notiser | socket.io skickar en notis när en bokning skapas, ändras eller tas bort. |
| Loggning | Winston skriver varje förfrågan i `combined.log` och varje fel i `error.log`. |
| Lastbalansering | `npm run start:cluster` startar en server per processorkärna. |

---

## Kom igång

### Det här behövs

- Node.js 24
- Docker (för PostgreSQL och Redis)

### 1. Hämta koden och installera paketen

```bash
git clone https://github.com/SimaSoolind/skar-coworking-api.git
cd skar-coworking-api
npm install
```

### 2. Starta databasen och Redis i Docker

```bash
docker run --name hotell-solsidan-db -e POSTGRES_PASSWORD=<välj-ett-lösenord> -e POSTGRES_DB=hotell_solsidan -p 127.0.0.1:5433:5432 -d postgres:17
```

```bash
docker run --name skar-redis -p 127.0.0.1:6379:6379 -d redis
```

Båda lyssnar bara på `127.0.0.1`. Det betyder att bara min egen dator kommer åt dem.

### 3. Skapa `.env`

`.env` är filen med hemligheterna. Kopiera mallen och fyll i egna värden:

```bash
cp .env.example .env
```

| Variabel | Med ord | Exempel |
|----------|---------|---------|
| `DATABASE_URL` | adressen till PostgreSQL | `postgres://postgres:<lösenord>@localhost:5433/hotell_solsidan` |
| `JWT_SECRET` | hemligheten som skriver under varje token. Den ska vara lång och slumpad. | `<minst 32 slumpade tecken>` |
| `REDIS_URL` | adressen till Redis | `redis://localhost:6379` |
| `NODE_ENV` | `production` på servern i molnet | `development` |

`.env` läggs aldrig på GitHub.

### 4. Skapa tabellerna och testdatan

```bash
npm run db:schema
```

```bash
npm run db:seed
```

### 5. Starta servern

```bash
npm run dev
```

Servern körs på `http://localhost:3000`. `GET /api/health` svarar `{ "message": "servern funkar" }`.
Finns den byggda frontenden (`frontend/dist`) visar servern den på alla andra adresser.

### Alla kommandon

| Kommando | Gör |
|----------|-----|
| `npm run dev` | startar servern och startar om den när jag sparar koden |
| `npm run start:cluster` | startar en server per processorkärna |
| `npm test` | kör testerna (vitest) |
| `npm run typecheck` | kontrollerar typerna |
| `npm run audit` | letar efter paket med kända säkerhetshål |
| `npm run db:schema` | bygger om tabellerna (all data försvinner) |
| `npm run db:seed` | lägger in testdata |

---

## Testkonton

Alla testkonton har lösenordet `Hemligt123`. Det är bara testdata.

| Användarnamn | Roll |
|--------------|------|
| `admin` | Admin |
| `Nora` | User |
| `Anna` | User |
| `Erik` | User |
| `Lisa` | User |
| `Elias` | User |
| `Maria` | User |
| `Johan` | User |

---

## API-dokumentation

### Så skickas token

När man loggar in lägger servern token i en cookie. Cookien är `HttpOnly`, så JavaScript kan inte läsa den.
Svaret på `POST /api/login` innehåller ingen token, bara `id`, `username` och `role`.

| Klient | Hur token skickas |
|--------|-------------------|
| Webbläsare (frontend) | i cookien `token` (`HttpOnly`, `SameSite=Strict`, `Secure` i production). Webbläsaren skickar den själv. |
| Postman | Testerna läser token ur `Set-Cookie` efter `POST /api/login` och skickar den i headern `Authorization: Bearer <token>`. |

`authMiddleware` läser headern först. Finns ingen header läser den cookien.

### Översikt

Alla adresser i API:t börjar med `/api`, till exempel `GET /api/rooms`. Adresser utan `/api` visar frontenden.

| Metod | Adress | Vem får | Gör |
|-------|--------|---------|-----|
| POST | `/api/register` | alla | skapar ett konto |
| POST | `/api/login` | alla | loggar in och lägger token i cookien |
| GET | `/api/me` | inloggad | visar vem som är inloggad (`id`, `username`, `role`) |
| POST | `/api/logout` | alla | tar bort cookien med token (204) |
| GET | `/api/rooms` | alla | visar alla rum |
| POST | `/api/rooms` | Admin | skapar ett rum |
| PUT | `/api/rooms/:id` | Admin | ändrar ett rum |
| DELETE | `/api/rooms/:id` | Admin | tar bort ett rum |
| GET | `/api/bookings` | inloggad | User ser sina egna, Admin ser alla (med användarnamn) |
| POST | `/api/bookings` | inloggad | skapar en bokning |
| PUT | `/api/bookings/:id` | ägaren eller Admin | ändrar en bokning |
| DELETE | `/api/bookings/:id` | ägaren eller Admin | tar bort en bokning |
| GET | `/api/users` | Admin | visar alla användare (utan lösenord) |
| DELETE | `/api/users/:id` | Admin | tar bort en användare och användarens bokningar |

### Konto

**POST /api/register**

```json
{ "username": "Sara", "password": "Hemligt123" }
```

Användarnamnet har 3–50 tecken. Det får bara ha bokstäver (även å, ä, ö), siffror, `-` och `_`. Lösenordet har 8–72 tecken.

| Status | När |
|--------|-----|
| 201 | kontot skapades. Svaret: `{ "id": 6, "username": "Sara", "role": "User" }` |
| 400 | fel data, till exempel för kort lösenord |
| 409 | användarnamnet är upptaget |

**POST /api/login**

```json
{ "username": "admin", "password": "Hemligt123" }
```

| Status | När |
|--------|-----|
| 200 | rätt. Cookien sätts. Svaret: `{ "id": 1, "username": "admin", "role": "Admin" }` |
| 400 | fel data |
| 401 | fel användarnamn eller lösenord. Samma text och samma tid i båda fallen. |

### Rum

**POST /api/rooms** och **PUT /api/rooms/:id** (Admin)

```json
{ "name": "Utö", "capacity": 6, "type": "conference" }
```

`type` är `workspace` eller `conference`. `capacity` är ett heltal, minst 1.

| Status | När |
|--------|-----|
| 200 / 201 | rummet ändrades / skapades |
| 204 | rummet togs bort (DELETE) |
| 400 | fel data eller ogiltigt id |
| 401 | ingen eller ogiltig token |
| 403 | inloggad, men inte Admin |
| 404 | rummet finns inte |
| 409 | ett annat rum heter redan så |

### Bokningar

**POST /api/bookings** och **PUT /api/bookings/:id**

```json
{ "room_id": 1, "start_time": "2026-12-20T09:00:00Z", "end_time": "2026-12-20T10:00:00Z" }
```

`user_id` skickas aldrig. Servern tar den från token, så ingen kan boka i någon annans namn.

| Status | När |
|--------|-----|
| 200 / 201 | bokningen ändrades / skapades |
| 204 | bokningen togs bort (DELETE) |
| 400 | fel data, eller sluttiden är före starttiden |
| 401 | ingen eller ogiltig token |
| 403 | bokningen är inte din (och du är inte Admin) |
| 404 | rummet eller bokningen finns inte |
| 409 | tiden krockar med en annan bokning i samma rum |

### Användare (Admin)

| Status | När |
|--------|-----|
| 200 | `GET /api/users`: lista med `id`, `username` och `role` |
| 204 | `DELETE /api/users/:id`: användaren och användarens bokningar togs bort |
| 400 | ogiltigt id |
| 401 / 403 | inte inloggad / inte Admin |
| 403 | Admin försöker ta bort sitt eget konto |
| 404 | användaren finns inte |

### Felmeddelanden

Alla fel ser likadana ut:

```json
{ "error": "Du måste logga in" }
```

SQL-fel och stack traces visas aldrig. Ett okänt fel ger `500` med ett allmänt meddelande.

---

## Notiser i realtid

Servern skickar notiser med socket.io på samma port som servern (3000 på min dator).

| Notis | Skickas när | Innehåll |
|-------|-------------|----------|
| `booking-created` | en bokning skapas | bokningen |
| `booking-updated` | en bokning ändras | bokningen |
| `booking-deleted` | en bokning tas bort | `{ "id": 17 }` |

- Bara inloggade får koppla upp sig. Webbläsaren skickar cookien automatiskt. Andra klienter (till exempel testskriptet) skickar token i `auth.token`.
- Notisen går bara till den som äger bokningen och till alla Admin.
- Bara websocket används (`transports: ['websocket']`).

**Prova:** starta servern och kör i en annan terminal:

```bash
npx tsx tests/notification-listener.ts admin Hemligt123
```

Skapa, ändra eller ta bort en bokning. Notisen visas i terminalen.

---

## Lastbalansering

```bash
npm run start:cluster
```

- Det startar en kopia av servern per processorkärna. Alla kopior delar port 3000.
- Förfrågningarna delas ut i tur och ordning (round robin). `GET /api/health` visar `pid`, så man ser vilken kopia som svarar.
- Om en kopia kraschar startar en ny direkt.
- Cachen ligger i Redis, så alla kopior delar samma cache.
- Notiserna går via Redis-adaptern (`@socket.io/redis-adapter`), så de når lyssnare på alla kopior.

Stoppa `npm run dev` först. Bara ett program åt gången kan använda port 3000.

---

## Säkerhet

| Risk | Så skyddar jag mot den |
|------|------------------------|
| SQL injection | Alla SQL-frågor använder `$1`, `$2`. Text från användaren sätts aldrig ihop med SQL. |
| Fel data | zod kontrollerar all body. Okända fält ger 400 (`strictObject`), så ingen kan skicka `role: "Admin"`. |
| Stulna lösenord | Bara bcrypt-hashen sparas. `password_hash` skickas aldrig i svaren. |
| Gissa användarnamn | Inloggningen ger samma text och tar lika lång tid, oavsett om namnet finns. Om namnet inte finns kör jag bcrypt mot en låtsas-hash. |
| Falsk token | `jwt.verify` godkänner bara `HS256`. |
| Borttagen användare | Token kan inte återkallas, så `authMiddleware` kollar i databasen att användaren finns kvar. Annars 401. |
| Stulen token (XSS) | Token ligger i en `HttpOnly`-cookie som JavaScript inte kan läsa. |
| CSRF | Cookien har `SameSite=Strict`. |
| Fel person ändrar | Rollkontroll (403) och ägarkontroll för bokningar (403). |
| Admin låser ute sig själv | Admin kan inte ta bort sitt eget konto (403). |
| Läckta fel | Felhanteraren visar aldrig SQL-fel eller stack trace. |
| Hemligheter | `.env` står i `.gitignore`. |
| HTTP-headers | `helmet` |
| Stora förfrågningar | `express.json({ limit: '100kb' })` |
| Loggar | Jag loggar metod och adress, aldrig body, lösenord eller token. |
| Databas och Redis | På min dator lyssnar de bara på `127.0.0.1`. På Render pratar servern med dem inne i Renders nätverk. |

---

## Tester

```bash
npm test
```

| Var | Vad |
|-----|-----|
| `tests/validation.test.ts` | vitest-tester för zod-reglerna (rum, bokningar, användare) |
| `tests/frontend-pages.test.ts` | servern visar frontenden, `/api` fungerar och inga filer utanför `frontend/dist` syns |
| Postman-samlingen | 30 tester, ett per regel: rätt och fel fall (200, 201, 204, 400, 401, 403, 404, 409) |
| `tests/notification-listener.ts` | testverktyg som skriver ut socket.io-notiser |

---

## Frontend

Ett React-gränssnitt (React 19 · TypeScript · Vite) som använder API:t.
Inloggningen ligger i en httpOnly-cookie, så frontend rör aldrig token.

| Steg | Kommando |
|------|----------|
| 1. Starta backend | `npm run dev` (i projektmappen, port 3000) |
| 2. Installera | `cd frontend` och sedan `npm install` |
| 3. Starta | `npm run dev` och öppna http://localhost:5173 |
| Tester | `npm test` (296 tester med vitest) |

Mappar, sidor och säkerhet: [frontend/README.md](frontend/README.md)

---

## Publicerad på Render

Projektet ligger på Render, i regionen Frankfurt (EU). Allt finns på en adress: https://skar-coworking-api.onrender.com

| Tjänst på Render | Vad den är |
|------------------|------------|
| Web Service `skar-coworking-api` | servern. Den visar också frontenden. |
| Postgres `skar-db` | databasen (PostgreSQL 17) |
| Key Value `skar-redis` | Redis för cachen och notiserna |

| Inställning | Värde |
|-------------|-------|
| Build Command | `npm ci --include=dev && npm ci --include=dev --prefix frontend && npm run build --prefix frontend` |
| Start Command | `npx tsx src/server.ts` |
| Miljövariabler | `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `NODE_ENV=production`, `NODE_VERSION=24` |

Värdena på hemligheterna står bara i Render, aldrig i koden eller på GitHub.
Gratisservern somnar när ingen använder den. Första anropet efter det tar ungefär en minut.

---

## Karta över projektet

```
skar-coworking-api/
├── .github/workflows/
│   └── tester.yml            GitHub kör testerna vid varje push
│
├── frontend/                 React-gränssnittet (se frontend/README.md)
│
├── src/
│   ├── server.ts             startar servern och kopplar socket.io
│   ├── cluster.ts            en server per processorkärna
│   ├── app.ts                middleware, adresser och felhanteraren sist
│   │
│   ├── config/               kopplingar
│   │   ├── database.ts           PostgreSQL (pg Pool)
│   │   ├── redis.ts              Redis för cachen och notiserna
│   │   ├── socket.ts             socket.io: token-kontroll och rum
│   │   └── logger.ts             Winston
│   │
│   ├── routes/               adresserna och vilka kontroller som körs
│   │   ├── all-routes.ts
│   │   ├── auth-routes.ts        /register, /login, /me, /logout
│   │   ├── room-routes.ts        /rooms
│   │   ├── booking-routes.ts     /bookings
│   │   └── user-routes.ts        /users
│   │
│   ├── controllers/          jobbet: SQL och svar med statuskod
│   │   ├── auth-controller.ts
│   │   ├── room-controller.ts
│   │   ├── booking-controller.ts
│   │   └── user-controller.ts
│   │
│   ├── middleware/           kontroller som körs före controllern
│   │   ├── request-logger.ts     loggar varje förfrågan
│   │   ├── validate.ts           zod → 400
│   │   ├── auth-middleware.ts    inloggad? → 401
│   │   ├── admin-middleware.ts   Admin? → 403
│   │   └── error-handler.ts      alla fel på ett ställe
│   │
│   ├── models/               TypeScript-typer
│   │   ├── user.ts, public-user.ts
│   │   ├── room.ts
│   │   └── booking.ts, admin-booking.ts
│   │
│   ├── schemas/              zod-regler
│   └── utils/
│       └── http-error.ts         fel med statuskod
│
├── db/
│   ├── schema.sql            tabellerna users, rooms, bookings
│   ├── seed.sql              testdata
│   ├── queries.sql           testfrågor
│   └── er-diagram.png        ER-diagrammet
│
├── tests/                    vitest + notis-lyssnaren
├── .env.example              mall för .env
└── package.json
```

### Så går en förfrågan genom projektet

Tänk på det som en kö med vakter. Varje vakt kontrollerar en sak innan förfrågan får gå vidare.

```
Postman
  → server.ts → app.ts
  → middleware (logger → helmet → json → auth → admin → validate)
  → routes → controllers
  → config/database.ts (SQL med $1, $2) → PostgreSQL
  → svar med statuskod och JSON
```

![ER-diagram](db/er-diagram.png)
