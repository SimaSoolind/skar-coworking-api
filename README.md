# Coworking-bokning – backend

Ett API där användare registrerar sig, loggar in och bokar arbetsplatser eller konferensrum.
Admin hanterar rum och användare.

**Teknik:** Node.js, Express, TypeScript, PostgreSQL (i Docker)

> Resten av README (installation, API-dokumentation, deploy) fylls i när projektet är klart.

---

## Karta över projektet

Strukturen är bestämd och ändras inte. Varje fil har en kommentar högst upp som säger vad som ska stå i den.

```
HotellSkar-api/
├── src/                      ALL KOD.
│   ├── server.ts             Startfilen. Startar servern.
│   ├── app.ts                Bygger appen: middleware + routes.
│   │
│   ├── config/               INSTÄLLNINGAR.
│   │   └── database.ts           Kopplingen till PostgreSQL        (F4)
│   │
│   ├── models/               RITNINGAR. Hur en rad i databasen ser ut (typer).
│   │   ├── user.ts               User                             (F4)
│   │   ├── room.ts               Room                             (F4)
│   │   └── booking.ts            Booking                          (F4)
│   │
│   ├── routes/               ADRESSERNA. Bara vilken funktion som körs.
│   │   ├── all-routes.ts         Samlar alla route-filer
│   │   ├── auth-routes.ts        POST /register, POST /login      (F6)
│   │   ├── room-routes.ts        /rooms                           (F5, F7)
│   │   └── booking-routes.ts     /bookings                        (F5)
│   │
│   ├── controllers/          JOBBET. Läser req, skickar res med statuskod.
│   │   ├── auth-controller.ts    Registrera och logga in          (F6)
│   │   ├── room-controller.ts    Skapa, hämta, ändra, ta bort rum (F5)
│   │   └── booking-controller.ts Bokningar och krockkontroll      (F5)
│   │
│   ├── middleware/           KONTROLLER som körs FÖRE controllern.
│   │   ├── request-logger.ts     Skriver "GET /rooms" i terminalen (F2)
│   │   ├── validate.ts           Kontrollerar datan med zod       (F5)
│   │   ├── auth-middleware.ts    Är användaren inloggad? (401)    (F6)
│   │   ├── admin-middleware.ts   Är användaren admin? (403)       (F7)
│   │   └── error-handler.ts      Fångar alla fel på ett ställe    (F5)
│   │
│   ├── schemas/              ZOD-REGLER. Hur datan ska se ut.
│   │   ├── user-schemas.ts       username, password               (F5)
│   │   ├── room-schemas.ts       name, capacity, type             (F5)
│   │   └── booking-schemas.ts    room_id, start_time, end_time    (F5)
│   │
│   └── utils/                HJÄLPARE.
│       └── http-error.ts         Ett fel med statuskod (409, 401)  (F5)
│
├── db/                       DATABASEN.
│   ├── schema.sql            Skapar tabellerna
│   ├── seed.sql              Testdata
│   ├── queries.sql           Testfrågor
│   └── er-diagram.png        ER-diagrammet
│
├── docs/                     Mina planer (privat – finns inte på GitHub)
├── public/                   Frontend
│
├── .env                      Hemligheter. Finns ALDRIG på GitHub.
├── .env.example              Mall för .env, utan riktiga värden
├── package.json              Paket och kortkommandon (npm run ...)
└── stegen.md                 Mina anteckningar (privat – finns inte på GitHub)
```

## Var lägger jag …?

| Jag ska skriva … | Fil |
|------------------|-----|
| en ny adress, t.ex. `GET /rooms` | `src/routes/` |
| vad som händer i adressen | `src/controllers/` |
| en SQL-fråga mot databasen | `src/controllers/` (kopplingen finns i `src/config/database.ts`) |
| hur en rad i databasen ser ut (typ) | `src/models/` |
| ett fel med statuskod, t.ex. 409 | `src/utils/http-error.ts` |
| en kontroll som körs före, t.ex. inloggning | `src/middleware/` |
| regler för hur datan ska se ut | `src/schemas/` |
| SQL för tabellerna | `db/schema.sql` |

## Så går en förfrågan genom projektet

```
Postman / React
   → src/server.ts → src/app.ts
   → src/middleware/ (logger, validate, auth, admin)
   → src/routes/
   → src/controllers/
   → src/config/database.ts (SQL med $1, $2)
   → db/ (PostgreSQL)
   → svar tillbaka med statuskod och JSON
```
