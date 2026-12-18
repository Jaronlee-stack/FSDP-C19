# Aikido Shinju-Kai (ASK) management system: backend reference

One Node.js server runs the REST API (Express 5 + PostgreSQL, MVC) and serves the four static portals from `src/public`.

| Portal | URL | Who |
| --- | --- | --- |
| Public site | `/landingpage/` | visitors: trial booking, join form, dojo and fee information |
| Student portal | `/student_portal/` | members |
| Instructor portal | `/instructor_portal/` | instructors (sign in on the staff page) |
| Office portal | `/admin_portal/` | Front desk and Business Admin |

`/` redirects to the public site. The pages keep no data of their own. They read and write through the API, and the browser stores only display preferences (sidebar collapsed, home view, sound).

## Requirements

- Node.js 20 or newer. CI runs Node 25 and the Docker image uses Node 22.
- PostgreSQL. Development and the schema are on PostgreSQL 18.

## Install

```powershell
npm ci
```

## Set up the database

Run these from the project root, one database per environment. Load them in this order:

```powershell
createdb FSDP
psql -d FSDP -v ON_ERROR_STOP=1 -f database/database_schema.sql
psql -d FSDP -v ON_ERROR_STOP=1 -f database/seed.sql
psql -d FSDP -v ON_ERROR_STOP=1 -f database/seed_extra.sql
psql -d FSDP -v ON_ERROR_STOP=1 -f database/seed_admins.sql
psql -d FSDP -v ON_ERROR_STOP=1 -f database/seed_enrolments.sql
```

`database_schema.sql` drops and recreates every table, so run it only on an empty database. See [database/README.md](../database/README.md) for the tables and seed rules.

## Configure

Copy `.env.example` to `.env` and fill it in. `.env` is git-ignored. Never commit it.

| Variable | Default | Meaning |
| --- | --- | --- |
| `NODE_ENV` | `development` | `production` turns on HSTS and `Secure` cookies, hides error details, and requires `JWT_SECRET` |
| `PORT` | `3000` | HTTP port |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | `localhost`, `5432`, `ask_dojo`, `postgres`, none | PostgreSQL connection. Set these in `.env` to your database, for example `FSDP` |
| `DB_POOL_MAX` | `10` | maximum pooled connections |
| `DB_SSL` | `false` | `true` connects with TLS (needed for hosted databases such as Neon) |
| `JWT_SECRET` | none | signs the session token. **Required in production.** In development a random value is used, so sessions end on every restart |
| `JWT_EXPIRES_IN` | `8h` | session length, for example `8h` or `30m` |
| `APP_TZ` | `Asia/Singapore` | time zone for "today" and class times |
| `APP_FAKE_TODAY` | unset | **development only.** Pins the date, for example `2026-11-06`, which the seed data is built around. Ignored in production |
| `LOGIN_RATE_MAX`, `LOGIN_RATE_WINDOW_MS` | `10`, `900000` | sign-in attempts per address per window |
| `CHANGE_PW_RATE_MAX`, `CHANGE_PW_RATE_WINDOW_MS` | `5`, `900000` | failed change-password attempts per account per window |
| `TRUST_PROXY` | unset | number of proxies in front of the server, when deployed behind one |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` | unset | email sending through Brevo. Without a key, notifications are only written to the sent log |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET` | unset | Telegram bot. The webhook rejects every update until `TELEGRAM_WEBHOOK_SECRET` is set |
| `GROQ_API_KEY`, `BEN_GROQ_MODEL`, `BEN_GROQ_URL` | unset | cloud model for Ben, the dojo assistant. Takes priority over Ollama |
| `OLLAMA_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS` | `http://localhost:11434`, unset, `60000` | local model for Ben. Ben escalates every question until `OLLAMA_MODEL` is set |
| `BEN_VAULT_PATH` | `Ben Bot/` in this project | folder of the Ben knowledge notes |

Generate a long random `JWT_SECRET` with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The seed data is dated around 6 November 2026. Without `APP_FAKE_TODAY` the server uses the real date, so seeded classes and bookings will look old or far ahead. For a demo, set `APP_FAKE_TODAY=2026-11-06` in `.env`.

## Run

```powershell
npm start      # node app.js
npm run dev    # node --watch app.js (restarts on change)
npm test       # test:checkin and test:venues (node:test, no database needed)
```

Open http://localhost:3000, or the port set in `PORT`.

### Run with Docker

```powershell
docker compose up -d --build     # app and database; the database loads on first start
docker compose logs -f app
docker compose down              # stop; data is kept in the pgdata volume
```

The compose file runs PostgreSQL in a container and loads `database/database_schema.sql` and the seed files on the first start only. The schema loads only into an empty volume. To reload, run `docker compose down -v`, which deletes the local data. The app is published on `APP_PORT` (default `3100`).

## Demo accounts

Every seeded account uses the password `password123`. It is for local demos only: change or remove these accounts before any real use.

| Portal | Sign in with | Who |
| --- | --- | --- |
| Student | `ASK-2025-1834` or `lervyn@email.com` | Lervyn Wong, 4th Kyu |
| Instructor (staff sign-in page) | `INS-0042` | Bob Tan Sensei |
| Business Admin (staff sign-in page) | `ADM-001` | Grace Lim |
| Front desk (staff sign-in page) | `ADM-101` | Daniel Ong |

`ADM-102` (Farah Yusof) is a deactivated front desk account and cannot sign in.

## Accounts and passwords

- **Members choose their own password** when they register, on the public join form or at the front desk. Staff never see it. Rules: at least 8 characters, a letter and a number, at most 72 bytes, and not the same as the email. The password is hashed with bcrypt and kept on the application until it is activated, then moved to `users.password_hash`.
- **Staff accounts** created by a Business Admin, and any password reset by one, get a temporary password shown once, and `users.must_change_password = true`.
- **Forced change:** while `must_change_password` is true, the account can call only `GET /auth/me`, `POST /auth/change-password` and `POST /auth/logout`. Every other authenticated call returns `403 PASSWORD_CHANGE_REQUIRED`, and the portals show a locked "Choose a new password" dialog.
- **Change password:** `POST /api/v1/auth/change-password` with `{ currentPassword, newPassword, confirmPassword }`. Errors include `400 CURRENT_PASSWORD_INCORRECT` (400, not 401, so the page does not sign the user out), `400 WEAK_PASSWORD`, `400 PASSWORD_REUSED` and `429 RATE_LIMITED`.
- **Session invalidation:** a change or reset sets `users.password_changed_at`. A token issued before that time returns `401 SESSION_EXPIRED`, which signs the account out everywhere else.

## Venue rosters

External venues run fixed weekly classes. Joining a roster books the student into every upcoming session of that class, and leaving cancels those bookings. Rosters can be edited on the office Venues page or by uploading a CSV. See [venue-roster-import.md](venue-roster-import.md) for the rules.

## Audit log

Every staff, auth, finance, grading, booking-override, closure and policy change writes one row to `audit_log` in the same transaction as the change. If the audit write fails, the change is rolled back. Each row keeps the actor, the action (`group.verb`), the entity, a readable summary, the changed field names and the IP and user agent. Passwords, hashes, tokens and card data are never recorded.

The table is append-only: a database trigger refuses `UPDATE`, `DELETE` and `TRUNCATE`.

Business Admins read it on **Audit log** in the office portal, with filters and CSV export. The front desk gets `403 BUSINESS_ADMIN_ONLY`.

Routine self-service actions (GET requests, student bookings and profile edits, and normal desk roster work) are not audited.

## API

Base path `/api/v1`. Responses are JSON. Errors look like `{ "error": { "code": "CLASS_FULL", "message": "..." } }`.

| Area | Prefix | Who may call it |
| --- | --- | --- |
| Reference and clock | `/meta`, `/reference` | anyone |
| Auth | `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/forgot-password`, `/auth/change-password` | anyone. `me` and `change-password` need a session |
| Public site | `/public/...` | anyone (trial and join are rate limited) |
| Student | `/student/...` | students, scoped to the signed-in student |
| Instructor | `/instructor/...` | instructors, only their own classes and grading panels |
| Office | `/admin/...` | front desk and Business Admin. Business Admin-only routes return `403 BUSINESS_ADMIN_ONLY` to the front desk |
| Telegram | `/telegram/...` | the bot webhook, checked against `TELEGRAM_WEBHOOK_SECRET` |

`GET /admin/audit` takes `from` and `to` (`YYYY-MM-DD`), `actorId`, `group`, `action`, `entityType`, `entityId`, `q`, and `page` / `pageSize` (default 25, max 100). It returns `{ rows, total, page, pageSize, pages, facets }`. `GET /admin/audit/export.csv` takes the same filters, returns up to 10 000 rows, and is itself logged.

## Folder tree

```
app.js                    entry point: builds the Express app, serves src/public, starts listening
database/                 database_schema.sql (full schema), seed files, docker/ (Docker init), README.md
docs/                     this file and the feature notes
Ben Bot/                  Ben's knowledge notes (read by the assistant)
qr-codes/                 generated dojo QR codes
src/
  config/                 environment parsing, PostgreSQL pool and transactions
  middleware/             auth (JWT cookie), role guards, validation, JSON-only guard, rate limits, headers, errors
  routes/                 one router per area, mounted under /api/v1 (routes/admin/ holds the office routers)
  controllers/            read the request, call a service, send the response (no SQL, no rules)
  services/               business rules: bookings, packages, attendance, grading, payments, registration, venues, Ben
  models/                 all SQL, parameterised queries only
  validators/             zod schemas for every request body, query and parameter
  utils/                  clock (today and now, APP_FAKE_TODAY), errors, password hashing, CSV
  public/                 the four static portals, plus css/, js/ and img/
tests/                    node:test suites run by npm test
```

A request flows `route -> middleware (auth, role, validate) -> controller -> service -> model -> PostgreSQL`.

## Security notes

- **Sessions:** a signed JWT in the `ask_token` cookie, `HttpOnly`, `SameSite=Lax`, and `Secure` in production. Passwords are hashed with bcryptjs. Sign-in failures return one generic message.
- **Authorisation:** the server checks role, admin type and record ownership on every route. Hiding menu items in the pages is only a convenience.
- **CSRF:** the cookie is `SameSite=Lax`, and every change request must send `Content-Type: application/json`. Anything else is refused with `415`.
- **Input:** each route validates its input with zod and rejects unknown fields. SQL uses parameters only, and `password_hash` and the dojo `qr_token` are never sent to a browser.
- **Headers:** helmet with a Content-Security-Policy that allows scripts from this server only.
- **Errors:** responses never contain stack traces. Details go to the server log.
- **Secrets:** only from the environment. Never commit `.env`.

## Not built yet

A real payment gateway (payments are recorded in the database), sending email and SMS for real (notifications are written to the sent log), file uploads (only the file name is kept), real-time updates, student photos, Google sign-in, and self-service password reset (the link is a mock, so a Business Admin resets passwords).
