# Cinema Project — CLAUDE.md

## Overview

A full-stack cinema booking system. The **backend** is a Django REST Framework API. The **frontend** is a Next.js 14 app inside `frontend/`. Both are fully built and working.

---

## Backend

### Stack
- Django 6 + Django REST Framework
- JWT authentication via `rest_framework_simplejwt`
- SQLite (development)
- Pillow for image handling (movie posters)
- API docs: Swagger UI at `/schema/swagger-ui/`, ReDoc at `/schema/redoc/`

### Running the backend
```bash
# Always use port 8100 — 8000/8001 are taken by other projects on this machine
source venv/bin/activate
python3 manage.py runserver 8100
```

### Apps & Models

**`movies` app**
- `CinemaHall` — name, rows, columns
- `Movie` — title, description, duration (minutes), release date, poster (ImageField, nullable)
- `ShowTime` — FK to Movie + CinemaHall, start_time (TimeField), price (integer, Tomans)

**`reservations` app**
- `Seat` — FK to ShowTime, row, column, is_reserved, reserved_by (FK User), reserved_until (DateTimeField)
- `is_available` property: seat is available if `is_reserved=False` OR `reserved_until` has passed (5-minute hold expiry)
- Signal in `reservations/signals.py` + connected in `reservations/apps.py ready()` auto-creates seats when a ShowTime is saved

**`users` app**
- Uses Django's built-in `User` model (no custom model)

### Serializer fields

| Model | Extra serializer fields |
|-------|------------------------|
| `Movie` | `showtimes_count`, `poster_url` (absolute URL) |
| `ShowTime` | `movie_title`, `hall_name`, `available_seats` (= total seats, not remaining), `movie_poster_url` (absolute URL) |
| `CinemaHall` | `total_seats` (= rows × columns) |

`poster_url` and `movie_poster_url` are `SerializerMethodField` that call `request.build_absolute_uri(obj.poster.url)`. They return `null` when no poster is set.

### API Endpoints

All endpoints are prefixed with `/api/`.

#### Users — `/api/users/`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `token/` | None | Obtain JWT pair (SimpleJWT default) |
| POST | `token/refresh/` | None | Refresh access token |
| POST | `register/` | None | Register new user |
| POST | `login/` | None | Login → returns `{access, refresh, user}` |
| POST | `logout/` | Required | Logout (clears Django session) |

#### Movies — `/api/movies/`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `movies/` | None | List all movies |
| GET | `movies/<id>/` | None | Movie detail |
| POST/PATCH/DELETE | `movies/<id>/` | Admin | Create/update/delete movie |
| GET | `showtimes/` | Required | List all showtimes |
| GET | `showtimes/<id>/` | Required | Showtime detail |
| POST/PATCH/DELETE | `showtimes/<id>/` | Admin | Manage showtimes |
| GET/POST/… | `cinemahalls/` | Admin only | Manage halls |

#### Reservations — `/api/reservations/`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `showtimes/<id>/seats/` | Required | All seats for a showtime |
| POST | `showtimes/<id>/seats/<seat_id>/reserve/` | Required | Reserve a seat (5-min hold) |

Reserve response: `{ message, seat, expires_at }` — `expires_at` drives the countdown timer.

### Permissions Summary
- **Public** (no auth): Movie list/detail
- **Authenticated user**: Showtime list/detail, seat list, seat reservation
- **Admin only** (`is_staff=True`): CinemaHall CRUD, Movie create/update/delete, Showtime create/update/delete

### Key Django settings (non-default)
```python
# CINEMA/settings.py
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
MEDIA_URL  = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME':  timedelta(hours=8),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
}

REST_FRAMEWORK = {
    'DEFAULT_THROTTLE_RATES': {
        'anon': '1000/day',
        'user': '5000/day',
    },
    ...
}

ALLOWED_HOSTS = ['localhost', '127.0.0.1']
CSRF_TRUSTED_ORIGINS = [
    'http://localhost:3000', 'http://localhost:3007',
    'http://127.0.0.1:3000', 'http://127.0.0.1:3007',
]
```

---

## Frontend

### Stack
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui (Radix base)
- **i18n**: `next-intl` — bilingual (Persian + English), RTL support for Persian
- **Auth**: JWT in cookies (`access_token` = JS-readable 8h, `refresh_token` = httpOnly 7d), set by Next.js route handlers
- **Language**: TypeScript

### Running the frontend
```bash
cd frontend && npm run dev
# Runs on http://localhost:3000 (or next available port, e.g. 3007)
```

If you get a stale webpack chunk error (`Cannot find module './vendor-chunks/...'`), delete the cache:
```bash
rm -rf frontend/.next && cd frontend && npm run dev
```

### Environment
`frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8100/api
API_URL=http://localhost:8100/api
```

### API call architecture (critical)

Client-side API calls do NOT go directly to Django (CORS) and do NOT use the `rewrites()` in `next.config.mjs` (it was removed because rewrites intercept before route handlers).

All browser-initiated API calls go through a Next.js catch-all route handler:
- `app/api/proxy/[...path]/route.ts`

The proxy reads `access_token` from the cookie server-side, adds `Authorization: Bearer`, forwards the original `Content-Type` (supports multipart for file uploads), and uses `arrayBuffer()` for the body so binary data is preserved.

`lib/api.ts` selects the base URL:
```ts
const BASE_URL = typeof window === 'undefined'
  ? (process.env.API_URL ?? '...')   // server components → direct Django URL
  : '/api/proxy';                     // browser → Next.js proxy route handler
```

### Auth cookie design
| Cookie | httpOnly | MaxAge | Purpose |
|--------|----------|--------|---------|
| `access_token` | No | 8 hours | Read by proxy handler + JS to set Authorization header |
| `refresh_token` | Yes | 7 days | Secure; not accessible by JS |
| `username` | No | 7 days | Display name in Navbar |

The middleware at `middleware.ts` excludes `api` from the matcher:
```ts
matcher: ['/((?!_next|api|.*\\..*).*)']
```
This is required so `/api/auth/login` and `/api/proxy/*` are NOT intercepted by the locale/auth middleware.

### Visual Design
- Dark, cinematic theme — `bg-zinc-950` base, `text-amber-400` accents
- RTL layout when Persian locale is active (`dir="rtl"` set on `<html>`)

---

## Complete Feature List

| Feature | Status | Notes |
|---------|--------|-------|
| Movie listing | Done | Filtered to movies with ≥1 showtime |
| Movie detail | Done | Poster, description, showtimes |
| Movie posters | Done | ImageField, served from `/media/`, uploaded via admin form |
| Seat grid | Done | Multi-select, green selected color, centered under screen bar |
| Reservation | Done | 5-min hold, countdown timer, persisted to localStorage |
| Profile | Done | localStorage-backed (reserved_by not in seat serializer) |
| Admin panel | Done | Full CRUD: movies (with image upload), halls, showtimes |
| Bilingual | Done | EN + FA, RTL |
| Auth | Done | JWT login/register/logout via route handlers |

---

## Frontend File Structure

```
frontend/
├── app/
│   ├── layout.tsx                        # Root layout (delegates to locale layout)
│   ├── globals.css
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts            # Sets access + refresh + username cookies
│   │   │   ├── register/route.ts         # Proxies to Django register
│   │   │   └── logout/route.ts           # Clears cookies + calls Django logout
│   │   └── proxy/[...path]/route.ts      # Catch-all proxy → Django (auth + CORS fix)
│   └── [locale]/
│       ├── layout.tsx                    # Locale layout: html dir, NextIntlClientProvider, Navbar
│       ├── page.tsx                      # Home page (hero + featured movies)
│       ├── movies/
│       │   ├── page.tsx                  # Movie listing (server, public, showtimes_count > 0 filter)
│       │   └── [id]/page.tsx             # Movie detail + poster + auth-gated showtimes
│       ├── auth/
│       │   ├── login/page.tsx            # Login form with password eye toggle
│       │   └── register/page.tsx         # Register form (auto-login after success)
│       ├── showtimes/[id]/seats/page.tsx # Seat selection (poster + SeatGrid)
│       ├── profile/page.tsx              # My reservations (client, localStorage-backed)
│       └── admin/
│           ├── layout.tsx                # Admin sub-nav
│           ├── page.tsx                  # Redirects to /admin/movies
│           ├── movies/page.tsx + AdminMoviesList.tsx
│           ├── showtimes/page.tsx + AdminShowtimesList.tsx
│           └── halls/page.tsx + AdminHallsList.tsx
├── components/
│   ├── Navbar.tsx                        # Sticky nav: links, locale toggle, auth state, logout
│   ├── MovieCard.tsx                     # Movie card: real poster image or gradient fallback
│   ├── SeatGrid.tsx                      # Multi-select cinema seat grid (client component)
│   ├── CountdownTimer.tsx                # Live 5-min countdown (pulses red < 60s)
│   ├── admin/
│   │   ├── MovieForm.tsx                 # Add/Edit movie form with image upload + preview
│   │   ├── HallForm.tsx                  # Add/Edit hall form
│   │   └── ShowtimeForm.tsx              # Add/Edit showtime form
│   └── ui/                              # shadcn/ui (button.tsx)
├── i18n/
│   ├── routing.ts                        # Locales: ['en', 'fa'], default: 'en'
│   ├── request.ts                        # next-intl server config
│   └── navigation.ts                     # Locale-aware Link, useRouter, usePathname
├── lib/
│   ├── types.ts                          # TypeScript interfaces (Movie, ShowTime, Seat, etc.)
│   ├── api.ts                            # API client (fetch wrapper + endpoint groups)
│   ├── auth.ts                           # Client-side cookie helpers + countdown utils
│   └── utils.ts                          # shadcn/ui cn() helper
├── messages/
│   ├── en.json                           # English translations
│   └── fa.json                           # Persian translations
├── middleware.ts                          # Auth guard + locale routing (excludes /api/)
├── next.config.mjs                        # next-intl plugin only (rewrites REMOVED)
└── .env.local                            # NEXT_PUBLIC_API_URL + API_URL
```

---

## Key Implementation Notes

- **Poster images** — `Movie.poster` is an `ImageField(upload_to='posters/', null=True, blank=True)`. Serializer adds `poster_url` (absolute URL via `request.build_absolute_uri`). `ShowTimeSerializer` adds `movie_poster_url` the same way. Frontend uses `<Image unoptimized>` for external URLs.
- **Showtime filtering** — frontend filters `showtimes_count > 0` for movie listings and `showtime.movie === movieId` for the detail page.
- **Admin detection** — not in the JWT payload. Admin pages get a 403 from Django if the user is not staff; frontend shows "Access denied". No client-side `is_admin` cookie.
- **`reserved_by` not in seat serializer** — profile page reads from localStorage (saved by `SeatGrid` at reserve-time).
- **`available_seats`** in ShowTime serializer = total hall seats (`rows × columns`), not actual remaining.
- **Seat reservation** is a two-step flow: reserve (5-min hold) → payment (payment not yet implemented).
- **next.config.mjs rewrites removed** — the original `/api/:path*` rewrite intercepted requests before the route handler could run, causing 403 CSRF errors from Django. The proxy route handler at `app/api/proxy/[...path]/route.ts` fully replaces it.
- **Movie CRUD uses FormData** — `moviesApi.create/update` accept `FormData` so the poster image can be included. `apiFetch` detects `instanceof FormData` and omits `Content-Type: application/json` so the browser sets the multipart boundary correctly.

---

## Development Workflow

```bash
# Terminal 1 — Backend
source venv/bin/activate
python3 manage.py runserver 8100

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Access at `http://localhost:3000` (or whatever port Next.js picks).

### Test accounts
| Username | Password | Role |
|----------|----------|------|
| `amir` | `cinema@Admin1` | Admin (is_staff + is_superuser) |
| `amirmohamad` | `cinema@User1` | Regular user |
