# Cinema Reservation System

A full-stack cinema ticket booking application. Users browse movies, pick a showtime, choose seats on an interactive grid, and hold a reservation for 5 minutes while they proceed to payment. Admins manage movies, halls, and showtimes through a built-in frontend panel.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Django 6 + Django REST Framework |
| Auth | JWT via SimpleJWT (8-hour access tokens) |
| Database | SQLite (development) |
| API Docs | drf-spectacular — Swagger + ReDoc |
| Frontend | Next.js 14 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| i18n | next-intl — English / Persian (RTL) |

---

## Features

### Public
- Movie listing — only movies with at least one active showtime are shown
- Movie detail page — poster image, description, duration, release year
- Bilingual UI — toggle between English and Persian (full RTL layout for Persian)

### Registered Users
- Browse showtimes for each movie (time, hall, price)
- Interactive cinema seat grid — color-coded by status: available, selected (green), held (yellow), taken (red), mine (amber)
- Select multiple seats at once and see the total price before confirming
- 5-minute reservation hold with a live countdown timer (pulses red below 60 seconds)
- Profile page — view active and past reservations

### Admin Users
- Full CRUD for Movies, Cinema Halls, and Showtimes via the frontend admin panel
- Upload or replace a movie poster image directly from the admin form
- Seats are auto-generated when a showtime is created — no manual seat management needed

---

## Local Setup

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Clone and create a virtual environment

```bash
git clone <repo-url>
cd cinema-project

python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Run Django migrations and start the backend

```bash
python3 manage.py migrate
python3 manage.py runserver 8100
```

> The frontend is configured to use port **8100**. Do not change this without also updating `frontend/.env.local`.

Backend URLs:
- API base: `http://localhost:8100/api/`
- Swagger UI: `http://localhost:8100/schema/swagger-ui/`
- ReDoc: `http://localhost:8100/schema/redoc/`

### 3. Install frontend dependencies and start Next.js

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:3000` (or the next available port such as 3007).

### 4. Environment file

`frontend/.env.local` is already present and configured:

```env
NEXT_PUBLIC_API_URL=http://localhost:8100/api
API_URL=http://localhost:8100/api
```

No changes are needed for local development.

---

## Credentials

### Admin account

| Field | Value |
|---|---|
| Username | `amir` |
| Password | `cinema@Admin1` |
| Role | Superuser — full access to admin panel and all API endpoints |

### Test user account

| Field | Value |
|---|---|
| Username | `amirmohamad` |
| Password | `cinema@User1` |
| Role | Regular user — can browse movies and reserve seats |

---

## Admin Panel Guide

The admin panel lives inside the Next.js frontend — the Django admin (`/django-admin/`) is separate and not required for day-to-day management.

### How to access

1. Go to `http://localhost:3000/en/auth/login` and log in with the **admin credentials** above.
2. Navigate to `http://localhost:3000/en/admin`.

The admin panel has three sections accessible from the sub-navigation bar.

---

### Movies (`/admin/movies`)

**Add a movie**
1. Fill in Title, Description, Duration (minutes), and optionally a Release Date.
2. Click the dashed **poster image** area to pick a JPEG or PNG file — a preview appears immediately.
3. Click **Save**. The movie will not appear on the public listing until it has at least one showtime.

**Edit a movie**
1. Click **Edit** on any movie row.
2. The form pre-fills with existing data. The current poster is shown as a small preview.
3. Choose a new image to replace the poster, or leave it unchanged.
4. Click **Save**.

**Delete a movie**
1. Click **Delete** and confirm in the browser dialog.
2. Deleting a movie also removes all its showtimes and the seats generated for those showtimes.

---

### Cinema Halls (`/admin/halls`)

**Add a hall**
1. Enter a hall name, the number of rows, and the number of seats per row.
2. Click **Save**. The total seat count (rows × columns) is calculated automatically.

Seats are created automatically when a showtime is assigned to a hall — you do not manage seats directly.

**Delete a hall**
- Deleting a hall removes all showtimes linked to it and all their seats.

---

### Showtimes (`/admin/showtimes`)

**Add a showtime**
1. Select a movie from the dropdown.
2. Select a hall from the dropdown.
3. Enter the start time (HH:MM format) and the ticket price in Tomans.
4. Click **Save**.

Seat rows for the selected hall are auto-created in the background immediately after the showtime is saved. A movie becomes visible on the public listing as soon as it has at least one showtime.

**Delete a showtime**
- Deleting a showtime removes all its seats. Any active reservations on those seats are also removed.

---

### Admin access notes
- Access is enforced server-side by Django. A regular user who navigates to `/admin` will see a clear "Access denied" message — the frontend does not rely on a client-side admin flag.
- The admin panel link does not appear in the navbar for regular users.

---

## Seeded Data

The following sample data comes pre-loaded in the database.

### Cinema Halls

| Name | Rows | Seats/Row | Total |
|---|---|---|---|
| VIP1 | 20 | 10 | 200 |
| Esteghlal | 10 | 10 | 100 |
| Hall 1 — Grand | 10 | 12 | 120 |
| Hall 2 — Classic | 8 | 10 | 80 |
| Hall 3 — VIP | 5 | 8 | 40 |

### Movies

| Movie | Showtimes | Poster |
|---|---|---|
| 50 kilo albalo | 5 | Yes |
| Oppenheimer | 2 | Yes |
| Dune: Part Two | 2 | Yes |
| Interstellar | 2 | Yes |
| The Dark Knight | 2 | Yes |
| Inception | 1 | Yes |
| Parasite | 1 | Yes |
| The Shawshank Redemption | 1 | Yes |
| Poor Things | 0 (not shown publicly) | Yes |

---

## API Reference

All endpoints are prefixed with `/api/`. The full interactive docs are at `http://localhost:8100/schema/swagger-ui/`.

| Method | Endpoint | Auth required |
|---|---|---|
| POST | `/api/users/login/` | No |
| POST | `/api/users/register/` | No |
| POST | `/api/users/logout/` | Yes |
| GET | `/api/movies/movies/` | No |
| GET | `/api/movies/movies/{id}/` | No |
| POST/PATCH/DELETE | `/api/movies/movies/{id}/` | Admin only |
| GET | `/api/movies/showtimes/` | Yes |
| GET | `/api/movies/showtimes/{id}/` | Yes |
| GET | `/api/reservations/showtimes/{id}/seats/` | Yes |
| POST | `/api/reservations/showtimes/{id}/seats/{seat_id}/reserve/` | Yes |

**Rate limits (development)**
- Anonymous: 1,000 requests / day
- Authenticated: 5,000 requests / day

---

## Architecture Notes

**Client-side API proxy** — All browser-initiated API calls go through a Next.js catch-all route handler at `/api/proxy/[...path]`. The handler reads the `access_token` cookie server-side and adds the `Authorization` header before forwarding to Django. This avoids CORS issues without requiring `django-cors-headers`.

**Seat generation** — A Django signal in `reservations/signals.py` fires after a `ShowTime` is saved and creates all seat objects automatically based on the hall's row/column dimensions.

**Token lifetime** — The JWT access token is valid for 8 hours. The cookie storing it is also set to 8 hours, so users stay logged in for a full workday without needing to re-authenticate.

**Poster images** — Stored under `media/posters/` in the project root. Django serves them at `/media/` in development mode. The serializer returns the full absolute URL so the frontend can display them directly with an `<img>` or Next.js `<Image>` tag.
