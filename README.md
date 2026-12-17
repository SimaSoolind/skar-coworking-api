# Skär Coworking – API för rumsbokning

Ett REST-API för ett coworking-kontor i skärgården. Användare registrerar sig, loggar in och bokar arbetsplatser eller konferensrum.
Admin hanterar rum och användare. Bokningar får notiser i realtid.

**Teknik:** Node.js 24 · Express 5 · TypeScript (strict) · PostgreSQL 17 · Redis · socket.io · zod · bcrypt · JWT · Winston · vitest

**Publik adress:** _fylls i efter deploy_

---

## Innehåll

1. [Funktioner](#funktioner)
2. [Kom igång](#kom-igång)
3. [Testkonton](#testkonton)
4. [API-dokumentation](#api-dokumentation)
5. [Notiser i realtid](#notiser-i-realtid)
6. [Lastbalansering](#lastbalansering)
7. [Säkerhet](#säkerhet)
8. [Tester](#tester)
9. [Karta över projektet](#karta-över-projektet)

---

## Funktioner

| Område | Vad |
|--------|-----|
| Konto | registrera och logga in. Lösenordet sparas bara som bcrypt-hash. Inloggning ger en JWT |
| Roller | `User` och `Admin`. Admin hanterar rum och användare |
| Rum | alla ser rummen. Bara Admin skapar, ändrar och tar bort |
| Bokningar | inloggade bokar. Krockande tider ger 409. User ser och ändrar bara sina egna |
| Cache | `GET /rooms` cachas i Redis i 60 sekunder. Cachen töms när ett rum ändras |
| Notiser | socket.io skickar en notis när en bokning skapas, ändras eller tas bort |
| Loggning | Winston loggar varje förfrågan i `combined.log` och fel i `error.log` |
| Lastbalansering | `npm run start:cluster` startar en server per processorkärna |

---

## Kom igång

### Det här behövs

- Node.js 24
- Docker (för PostgreSQL och Redis)

### 1. Hämta koden och installera paketen

```bash
git clone <repo-adressen>
cd HotellSkar-api
npm install
```

### 2. Starta databasen och Redis i Docker

```bash
docker run --name hotell-solsidan-db -e POSTGRES_PASSWORD=<välj-ett-lösenord> -e POSTGRES_DB=hotell_solsidan -p 127.0.0.1:5433:5432 -d postgres:17
```

```bash
docker run --name skar-redis -p 127.0.0.1:6379:6379 -d redis
```

Båda lyssnar bara på `127.0.0.1`, så att de inte syns utanför datorn.

### 3. Skapa `.env`

Kopiera mallen och fyll i egna värden:

```bash
cp .env.example .env
```

| Variabel | Betyder | Exempel |
|----------|---------|---------|
| `DATABASE_URL` | adressen till PostgreSQL | `postgres://postgres:<lösenord>@localhost:5433/hotell_solsidan` |
| `JWT_SECRET` | hemligheten som signerar token. Lång och slumpad | `<minst 32 slumpade tecken>` |
| `REDIS_URL` | adressen till Redis | `redis://localhost:6379` |
| `NODE_ENV` | `production` på servern i molnet | `development` |

`.env` finns aldrig på GitHub.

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

Servern körs på `http://localhost:3000`. `GET /` svarar `{ "message": "servern funkar" }`.

### Alla kommandon

| Kommando | Gör |
|----------|-----|
| `npm run dev` | startar servern och startar om den när koden ändras |
| `npm run start:cluster` | startar en server per processorkärna |
| `npm test` | kör testerna (vitest) |
| `npm run typecheck` | kontrollerar typerna |
| `npm run audit` | letar efter sårbara paket |
| `npm run db:schema` | bygger om tabellerna (all data försvinner) |
| `npm run db:seed` | lägger in testdata |

---

## Testkonton

Alla testkonton har lösenordet `Hemligt123`.

| Användarnamn | Roll |
|--------------|------|
| `admin` | Admin |
| `Nora` | User |
| `Anna` | User |
| `Erik` | User |
| `Lisa` | User |

---

## API-dokumentation

### Så skickas token

`POST /login` ger token på två sätt:

| Klient | Hur token skickas |
|--------|-------------------|
| Webbläsare (frontend) | i en cookie som heter `token` (`HttpOnly`, `SameSite=Strict`, `Secure` i production). Webbläsaren skickar den själv |
| Postman och andra API-klienter | i headern: `Authorization: Bearer <token>` |

`authMiddleware` läser headern först, annars cookien.

### Översikt

| Metod | Adress | Vem får | Gör |
|-------|--------|---------|-----|
| POST | `/register` | alla | skapar ett konto |
| POST | `/login` | alla | loggar in och ger en token |
| GET | `/me` | inloggad | visar vem som är inloggad (`id`, `username`, `role`) |
| POST | `/logout` | alla | tar bort cookien med token (204) |
| GET | `/rooms` | alla | visar alla rum |
| POST | `/rooms` | Admin | skapar ett rum |
| PUT | `/rooms/:id` | Admin | ändrar ett rum |
| DELETE | `/rooms/:id` | Admin | tar bort ett rum |
| GET | `/bookings` | inloggad | User ser sina egna, Admin ser alla (med användarnamn) |
| POST | `/bookings` | inloggad | skapar en bokning |
| PUT | `/bookings/:id` | ägaren eller Admin | ändrar en bokning |
| DELETE | `/bookings/:id` | ägaren eller Admin | tar bort en bokning |
| GET | `/users` | Admin | visar alla användare (utan lösenord) |
| DELETE | `/users/:id` | Admin | tar bort en användare och användarens bokningar |

### Konto

**POST /register**

```json
{ "username": "Sara", "password": "Hemligt123" }
```

Användarnamnet har 3–50 tecken: bara bokstäver (även å, ä, ö), siffror, `-` och `_`. Lösenordet har 8–72 tecken.

| Status | När |
|--------|-----|
| 201 | kontot skapades. Svaret: `{ "id": 6, "username": "Sara", "role": "User" }` |
| 400 | fel data, till exempel för kort lösenord |
| 409 | användarnamnet är upptaget |

**POST /login**

```json
{ "username": "admin", "password": "Hemligt123" }
```

| Status | När |
|--------|-----|
| 200 | rätt. Sätter cookien. Svaret: `{ "id": 1, "username": "admin", "role": "Admin", "token": "eyJ..." }` |
| 400 | fel data |
| 401 | fel användarnamn eller lösenord |

### Rum

**POST /rooms** och **PUT /rooms/:id** (Admin)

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

### Bokningar

**POST /bookings** och **PUT /bookings/:id**

```json
{ "room_id": 1, "start_time": "2026-12-20T09:00:00Z", "end_time": "2026-12-20T10:00:00Z" }
```

`user_id` skickas aldrig. Servern tar den från token.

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
| 200 | `GET /users`: lista med `id`, `username` och `role` |
| 204 | `DELETE /users/:id`: användaren och användarens bokningar togs bort |
| 400 | ogiltigt id |
| 401 / 403 | inte inloggad / inte Admin |
| 404 | användaren finns inte |

### Felmeddelanden

Alla fel har samma form:

```json
{ "error": "Du måste logga in" }
```

SQL-fel och stack traces visas aldrig. Okända fel ger `500` med ett allmänt meddelande.

---

## Notiser i realtid

Servern skickar notiser med socket.io på samma port (3000).

| Notis | Skickas när | Innehåll |
|-------|-------------|----------|
| `booking-created` | en bokning skapas | bokningen |
| `booking-updated` | en bokning ändras | bokningen |
| `booking-deleted` | en bokning tas bort | `{ "id": 17 }` |

- Bara inloggade får koppla upp sig. Token skickas i `auth.token`.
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

- Startar en kopia av servern per processorkärna. Alla delar port 3000.
- Förfrågningarna fördelas i tur och ordning (round robin). `GET /` visar `pid`, så att man ser vilken kopia som svarar.
- Om en kopia kraschar startar en ny direkt.
- Cachen ligger i Redis, så alla kopior delar den.
- Notiserna går via Redis-adaptern (`@socket.io/redis-adapter`), så de når lyssnare på alla kopior.

Stoppa `npm run dev` först. Bara ett program kan använda port 3000.

---

## Säkerhet

| Risk | Skydd |
|------|-------|
| SQL injection | alla SQL-frågor använder `$1`, `$2`, aldrig ihopsatt text |
| Felaktig data | zod kontrollerar all body. Okända fält ger 400 (`strictObject`) |
| Stulna lösenord | bara bcrypt-hash sparas. `password_hash` skickas aldrig i svaren |
| Falsk token | `jwt.verify` med bara `HS256` |
| Stulen token (XSS) | token i en `HttpOnly`-cookie, som JavaScript inte kan läsa |
| CSRF | cookien har `SameSite=Strict` |
| Fel person ändrar | rollkontroll (403) och ägarkontroll för bokningar (403) |
| Läckta fel | felhanteraren visar aldrig SQL-fel eller stack trace |
| Hemligheter | `.env` finns i `.gitignore` |
| HTTP-headers | `helmet` |
| Stora förfrågningar | `express.json({ limit: '100kb' })` |
| Loggar | loggar metod och adress, aldrig body, lösenord eller token |
| Databas och Redis | lyssnar bara på `127.0.0.1` |

---

## Tester

```bash
npm test
```

| Var | Vad |
|-----|-----|
| `tests/*.test.ts` | vitest-tester för zod-reglerna (rum, bokningar, användare) |
| Postman-samlingen | alla adresser, rätt och fel fall (200, 201, 204, 400, 401, 403, 404, 409) |
| `tests/notification-listener.ts` | testverktyg som skriver ut socket.io-notiser |

---

## Karta över projektet

```
HotellSkar-api/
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
│   │   ├── auth-routes.ts        /register, /login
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

```
Postman
  → server.ts → app.ts
  → middleware (logger → helmet → json → auth → admin → validate)
  → routes → controllers
  → config/database.ts (SQL med $1, $2) → PostgreSQL
  → svar med statuskod och JSON
```

![ER-diagram](db/er-diagram.png)
