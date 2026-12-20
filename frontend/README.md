⬅️ [Huvud-README (backend och API)](../README.md)

# Skär Coworking – frontend

React + TypeScript + Vite. Sidan pratar med Skärs backend (`../src/`).

## Kommandon

Kör dem i mappen `frontend/`.

| Kommando | Gör |
|---|---|
| `npm run dev` | startar sidan på http://localhost:5173 |
| `npm test` | kör alla tester en gång |
| `npx tsc -b --noEmit` | kontrollerar typerna |
| `npm run lint` | letar fel i koden (ESLint) |

Backend måste köras samtidigt (`npm run dev` i projektmappen, port 3000).

## Mapparna

| Mapp | Innehåll |
|---|---|
| `src/pages/` | en fil per sida. Sidan visar bara, logiken ligger i hooks |
| `src/components/` | små delar som visas på sidorna. En mapp per sida (`home/`, `rooms/`, `book/`, `my-bookings/`, `account/`, `admin/`, `info/`), `layout/` för sidhuvud och sidfot, `shared/` för det som flera sidor använder |
| `src/hooks/` | logiken: hämtar data, håller reda på laddar, fel och klart. Samma mappar som `components/` (`account/`, `admin/`, `book/`, `home/`, `layout/`, `my-bookings/`, `shared/`) |
| `src/utils/` | små funktioner utan React: kontroller, tider och listor. Samma mappar (`account/`, `admin/`, `my-bookings/`, `shared/`) |
| `src/api/` | anropen till backend, en fil per resurs. Allt går via `http.ts` |
| `src/context/` | vem som är inloggad. Delas med hela appen |
| `src/texts/` | texterna som visas på sidorna, en fil per område |
| `src/types/` | TypeScript-typer, samma fältnamn som i backend |
| `src/styles/` | CSS. `tokens.css` och `components.css` är designsystemet. Övriga filer är Skärs egna klasser |
| `public/rooms/` | rumsbilderna. Filen heter som rummets id: `1.jpg` till `7.jpg` |
| `public/icons/` | ikonerna (SVG) |
| `public/images/` | startsidans film `start.mp4` och bilden `start.jpg`, som syns innan filmen startar |
| `tests/` | testerna (Vitest). Samma mappar som `components/` (`account/`, `admin/`, `book/`, `home/`, `info/`, `layout/`, `my-bookings/`, `rooms/`, `shared/`). `helpers/` har låtsas-fetch, `renderWithApp` och `setup.ts`, som körs före alla tester |

## Sidorna (routes)

| Adress | Sida | Vem |
|---|---|---|
| `/` | Startsidan | alla |
| `/rooms` | Rummen | alla |
| `/login` | Logga in | alla |
| `/register` | Skapa konto | alla |
| `/book` | Boka ett rum | alla. Inloggning krävs för att bekräfta |
| `/bookings` | Mina bokningar | inloggad |
| `/admin` | Översikt för admin | admin |
| `/admin/rooms` | Hantera rum | admin |
| `/admin/users` | Hantera användare | admin |
| `/about` | Om projektet | alla |
| `/privacy` | Integritet | alla |
| `/accessibility` | Tillgänglighet | alla |

## Så hänger det ihop

```
sida (pages/)  →  logik (hooks/)  →  anrop (api/)  →  proxyn  →  backend
```

`vite.config.ts` skickar `/api/...` till backend på port 3000, utan `/api`.

## Säkerhet

- Inloggningen ligger i en httpOnly-cookie. Frontend rör aldrig token.
- Inget sparas i webbläsarens lagring.
- Användaren ser backendens korta text eller "Något gick fel". Aldrig tekniska fel.
- Admin-sidorna visas bara för admin. Backend kontrollerar ändå.
