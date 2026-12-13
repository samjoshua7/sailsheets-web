# SailSheets Web: Build Plan (under 24 hours left, as of Sun 13 Dec 2026, 22:10 IST)

Where this file and AGENTS.md disagree, this file wins. First update AGENTS.md section 4 to match.
Goal: meet every line of `technical_assessment.txt`. Extras come only after that.

## Rules for the AI agent
- Do one step at a time. Stop after each, explain the files in plain words, and let Joshua run it.
- Keep the code simple enough to explain in an interview. No extra libraries without a reason.
- Do NOT write the parts marked [CODE0]. Joshua builds those with the Code0 extension.
- Never claim something works unless you ran it.

## Scope
Build: register/login, approval of new users, daily homework board, add/edit/delete homework,
per-user completion ticks, admin users page, pirate theme, server wake-up screen, deployment.

Cut (list under "Known limitations / future work"): homework approval queue, semester and subject
management UI (seed them), forgot password, notifications, file uploads.

## Data model
- User: fullname, email (unique, lowercase), passwordHash, role `student|editor|admin`,
  status `pending|active`. New users are student + pending.
- Semester: name, isCurrent, subjects [{ _id, code, name }]
- Homework: semesterId, subjectId, date (string YYYY-MM-DD), task, editedBy, editedAt.
  Unique index: semesterId + subjectId + date.
- Completion: userId, homeworkId. Unique index on both. A record means "done".

## API
| Method and path | Who |
|---|---|
| GET /api/health | anyone (no auth) |
| POST /api/auth/register, /login; GET /api/auth/me | anyone / logged in |
| GET /api/homework?date=YYYY-MM-DD | active users |
| PUT /api/homework (create or update), DELETE /api/homework/:id | editor, admin |
| PUT / DELETE /api/homework/:id/completion | active users |
| GET /api/admin/users, PATCH /api/admin/users/:id | admin |

Rules:
- Read role and status from the database on every request, not only from the JWT.
- If the task text changes, delete its completions. Deleting homework deletes them too.
- Build dates from local time. `toISOString()` gives the wrong day in India before 05:30.
- Errors return `{ message, errors? }` from one error middleware.
- A seed script creates the first admin (from env variables), one semester and its subjects.

## Order of work (hours of actual work, about 14 total)
| Step | Hours | Work |
|---|---|---|
| 0 | 0.5 | Fix .gitignore (node_modules, .env, dist), scaffold client/ and server/, create Atlas cluster |
| 1 | 2.5 | Server: models, auth, role middleware, error handler, seed |
| 2 | 1.5 | Homework and completion routes. [CODE0] task 1: completion routes |
| 3 | 1 | Deploy a bare version: Render (server) and Vercel (client) |
| 4 | 3.5 | Login, homework board, add/edit modal. [CODE0] task 2: date navigation component |
| 5 | 1 | Admin users page |
| 6 | 1.5 | Jest + Supertest: auth, role blocking, validation, homework. [CODE0] task 3: validation tests |
| 7 | 1 | Pirate theme and wake-up screen |
| 8 | 1.5 | README, screenshots, final test on the live link. [CODE0] task 4: debug one real bug |

If time runs short: cut theme polish first, then delete-homework. Never cut tests, README or Code0.

## Code0 log
After each [CODE0] task, Joshua writes in CODE0_LOG.md: what he asked, what Code0 produced,
what he checked himself, what he changed, the outcome. Only what really happened.

## Theme
Use `assets/THEME.md`. In CSS the see-through brown is `rgba(75, 34, 20, 0.69)`.
Logo: `app_logo.png`. Favicon: `ic_launcher-playstore.png`. Banner and brochure: README.
Shrink images before putting them in the client.

## Wake-up screen
Render's free service sleeps after 15 minutes without traffic and takes about 1 minute to wake.
It gives the browser no countdown, so do not fake one.
- On app load, call /api/health. If there is no reply in 3 seconds, show "Waking the ship..."
  with a seconds-elapsed counter and "usually about a minute".
- Keep retrying. Open the app when it answers. After 2 minutes, show a Retry button.

## Deploy checklist
- Atlas: network access must allow Render (0.0.0.0/0 is the simple option; use a strong password).
- Render env: MONGODB_URI, JWT_SECRET, CLIENT_URL (for CORS), admin seed values.
- Vercel env: VITE_API_URL. Add a rewrite to index.html so page refresh does not 404.
- README: live link, a note about the one-minute wake-up, and a demo student login.
  Do not publish admin credentials.
