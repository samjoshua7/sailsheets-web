# SailSheets Web — Codebase & Interview Guide

## File-by-File Overview

### Backend (`server/`)
- `server/index.js`: Connects to MongoDB via `connectDB()` and starts the Express HTTP server on `PORT`.
- `server/app.js`: Configures CORS (`CLIENT_URL`), JSON body parsing, `/api/health`, `/api/auth`, `/api/homework`, `/api/admin`, 404 fallback, and centralized `errorHandler`.
- `server/config/db.js`: Connects Mongoose to `MONGODB_URI` (throws early if missing).
- `server/seed.js`: Idempotent script that creates the initial `admin` user (from `ADMIN_*` env vars) and the current `Semester` (`2025-26 Odd` with 5 subjects).
- `server/models/User.js`: User schema (`fullname`, unique lowercase `email`, `passwordHash`, `googleUid`, `role`, `status`).
- `server/models/Semester.js`: Semester schema (`name`, `isCurrent`, embedded `subjects: [{ code, name }]`).
- `server/models/Homework.js`: Homework schema (`semesterId`, `subjectId`, `date` `YYYY-MM-DD`, `task`, `editedBy`, `editedAt`) with unique compound index `{ semesterId, subjectId, date }`.
- `server/models/Completion.js`: Per-user completion record (`userId`, `homeworkId`) with unique compound index `{ userId, homeworkId }`.
- `server/middleware/authMiddleware.js`: Verifies `Bearer <token>` JWT, then loads the user from MongoDB on every request so role/status changes take effect immediately.
- `server/middleware/roleMiddleware.js`: `requireActive` blocks `pending` users (403); `requireRole(...roles)` enforces RBAC (403).
- `server/middleware/errorHandler.js`: `AppError` class + centralized Express error middleware returning `{ message, errors? }` (handles Mongoose `ValidationError` and duplicate key `11000`).
- `server/routes/auth.js`: `POST /register` (always `student` + `pending`), `POST /login`, `POST /google` (verifies Firebase RS256 ID token), `GET /me`.
- `server/routes/homework.js`: `GET /` (groups semester subjects with homework & current user's completion), `PUT /` (upserts homework, deletes completions if `task` changed), `DELETE /:id` (deletes homework + completions). Also mounts `completion.js`.
- `server/routes/completion.js`: `PUT` / `DELETE` completion endpoints. *(Note: `homework.js` mounts it at `/:id/completion` while `completion.js` also defines `/:id/completion` — a great debugging talking point.)*
- `server/routes/admin.js`: `GET /users` (sorted pending-first) and `PATCH /users/:id` (approve/suspend or change role, blocking self-demotion/self-suspension).
- `server/tests/*`: `setup.js` (in-memory MongoDB via `mongodb-memory-server`), `auth.test.js`, `homework.test.js`, `admin.test.js`.

### Frontend (`client/`)
- `client/vercel.json`: Rewrites all routes to `/index.html` so React Router paths don't 404 on page refresh.
- `client/src/api/client.js`: Centralized `apiFetch` attaching the JWT from `localStorage` and normalizing `{ message, errors }` errors.
- `client/src/utils/date.js`: Builds `YYYY-MM-DD` from local `Date` fields (`getFullYear`, `getMonth`, `getDate`) instead of `toISOString()`.
- `client/src/context/AuthContext.jsx`: Stores `user` & `loading`, hydrates session via `GET /api/auth/me` on mount, exposes `login`, `register`, `logout`, `refreshUser`.
- `client/src/components/ServerWakeGate.jsx`: Calls `/api/health` on load; after 3s without a reply, shows `"Waking the ship..."` with elapsed seconds; after 120s, shows a `Retry` button.
- `client/src/components/DateNav.jsx`: Prev/Next day buttons, native date input, formatted date, and Jump to Today button.
- `client/src/components/HomeworkModal.jsx`: Create/edit/delete modal for a subject on the selected date.
- `client/src/components/Navbar.jsx`: Pirate-themed top bar with logo, role badge, Admin link (for admins), and Logout.
- `client/src/pages/AuthPage.jsx`: Login/Register toggle plus `"Awaiting Captain's Approval"` screen for `pending` users.
- `client/src/pages/HomeworkBoard.jsx`: Splits subjects into **Works** (with completion checkbox + Edit button) and **No Works** (with Add button for editors/admins).
- `client/src/pages/AdminPanel.jsx`: Crew Roster table to approve/suspend users and update roles.

---

## Likely Interview Questions

1. **Why load the user from MongoDB in `authMiddleware` on every request instead of trusting the JWT payload?**
   - JWTs are stateless and valid until expiry (7 days here). If an admin approves a `pending` user, promotes a `student` to `editor`, or suspends a user, reading `role` and `status` from MongoDB ensures changes take effect immediately without waiting for re-login.
2. **Why not use `new Date().toISOString().slice(0, 10)` for homework dates?**
   - `toISOString()` converts to UTC. In IST (UTC+05:30), between 00:00 and 05:29 AM local time, `toISOString()` returns yesterday's date, showing the wrong day's homework.
3. **Why is `Completion` its own collection instead of a `completedBy: [userId]` array on `Homework`?**
   - A separate collection with a unique `{ userId, homeworkId }` index avoids unbounded array growth on `Homework` documents, prevents write contention when many students tick tasks concurrently, and makes per-user queries (`{ userId, homeworkId: { $in: ids } }`) fast and index-backed.
4. **Why delete `Completion` records when a homework's `task` text changes?**
   - If an editor updates `"Read Chapter 3"` to `"Read Chapter 3 and solve Q1-Q5"`, students who checked off the old task haven't completed the new one yet. Resetting completions prevents false "Done" states.
5. **How does the Render wake-up screen work without a fake progress bar?**
   - Render gives no boot progress percentage. `ServerWakeGate` polls `/api/health`; if it hasn't answered after 3s, it shows an honest elapsed-seconds counter (`"usually about a minute"`), keeps retrying every 3s, opens the app immediately on `200 OK`, and offers a manual `Retry` button after 120s.
6. **How is error handling structured on the backend?**
   - Route handlers throw `new AppError(message, statusCode, errors)` and forward unexpected errors via `next(err)` to one centralized `errorHandler` middleware, which formats `{ message, errors? }` consistently and translates Mongoose validation/duplicate-key errors into 400/409 responses.
