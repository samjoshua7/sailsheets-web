# SailSheets Web

![SailSheets Banner](assets/sail-sheets-launcher-banner.png)

A collaborative, pirate-themed college homework diary built on the **MERN stack** (MongoDB, Express.js, React.js, Node.js). SailSheets replaces cluttered class group chats with a single daily subject-wise homework board where class editors/admins post assignments and every student tracks their own completion across devices.

> **Note on Cold Starts:** If hosted on Render's free tier, the backend sleeps after 15 minutes of inactivity and takes ~1 minute to wake up. The app automatically shows a **"Waking the ship..."** screen with an elapsed timer until `/api/health` responds.

## Live Demo

- **Frontend (Vercel):** `<add-your-vercel-url-here>`
- **Backend API (Render):** `<add-your-render-url-here>/api/health`
- **Demo Student Account:** `<add-demo-student-email>` / `<add-demo-student-password>` *(do not publish admin credentials)*

## Features

- **Registration & Admin Approval Gate:** New accounts register as `student` with `status: "pending"` and see an awaiting-approval screen until an `admin` activates them.
- **Role-Based Access Control (`student` | `editor` | `admin`):**
  - `student`: View daily homework board and toggle personal completion checkboxes.
  - `editor`: Create, edit, and delete daily homework for any subject.
  - `admin`: All editor permissions plus the **Crew Roster** (`/admin`) to approve/suspend users and change roles (with self-demotion/self-suspension protection).
- **Daily Homework Board (`Works` & `No Works`):** Subjects with tasks appear in **Works** (`"Today's haul: N tasks"` with slightly tilted subject tags and a gold `"X marks the spot"` stamp on completed items); subjects without tasks appear in **No Works** (`"Calm seas. No work today!"`).
- **Monthly Calendar (`/calendar`):** Full 7-column month grid showing daily task counts; clicking any date opens that day's board directly (`/?date=YYYY-MM-DD`).
- **Settings (`/settings`) & Theme Toggle:** Light (parchment + nautical-chart grid) and Dark (night sea) CSS-variable themes following system preference with `localStorage` persistence, plus PWA install prompt.
- **Responsive Shell & Installable PWA:** Desktop left side nav, mobile fixed bottom bar, confirmation modal on Logout, and standalone PWA manifest + service worker (API responses are never cached).
- **Local-Time Date Navigation:** Previous/Next day buttons, date picker, and Jump to Today, built with local calendar dates so IST (UTC+05:30) never shifts backward before 05:30 AM.
- **Synced Per-User Completions:** Stored in MongoDB (`Completion` collection) instead of local storage. Editing a homework's task text or deleting it automatically clears stale completions.
- **Render Cold-Start Wake-Up Screen:** Pings `/api/health` on load; if no response arrives within 3 seconds, displays `"Waking the ship..."` with an elapsed seconds counter and a Retry button after 2 minutes.

## Tech Stack

- **Database:** MongoDB + Mongoose
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `cors`
- **Frontend:** React 19, Vite, React Router DOM, Tailwind CSS v4
- **Testing:** Jest, Supertest, `mongodb-memory-server`

## Architecture

```text
sailsheets-web/
├── client/                     # React + Vite frontend
│   ├── public/                 # Resized app_logo.png and favicon.png
│   ├── src/
│   │   ├── api/client.js       # Fetch wrapper + typed API helpers
│   │   ├── components/         # DateNav, HomeworkModal, Navbar, ServerWakeGate
│   │   ├── context/            # AuthContext (JWT + fresh /api/auth/me)
│   │   ├── pages/              # AuthPage, HomeworkBoard, AdminPanel
│   │   └── utils/date.js       # Local YYYY-MM-DD helpers
│   └── vercel.json             # SPA rewrite to index.html
└── server/                     # Node.js + Express backend
    ├── config/db.js            # Mongoose connection
    ├── middleware/             # authMiddleware, roleMiddleware, errorHandler
    ├── models/                 # User, Semester, Homework, Completion
    ├── routes/                 # /api/auth, /api/homework, /api/admin
    ├── tests/                  # Jest + Supertest integration tests
    ├── app.js                  # Express app + /api/health
    ├── index.js                # Server entry point
    └── seed.js                 # Seeds initial admin + current semester
```

### API Endpoints

| Method & Path | Access | Description |
|---|---|---|
| `GET /api/health` | Public | Health check for wake-up gate |
| `POST /api/auth/register` | Public | Register new `pending` student |
| `POST /api/auth/login` | Public | Login and receive JWT |
| `POST /api/auth/google` | Public | Firebase Google ID token login |
| `GET /api/auth/me` | Authenticated | Fresh user profile from DB |
| `GET /api/homework?date=YYYY-MM-DD` | Active users | Daily board with per-user completion |
| `GET /api/homework/month?month=YYYY-MM` | Active users | Monthly task count summary per day |
| `PUT /api/homework` | Editor, Admin | Create or update homework (resets completions if task changed) |
| `DELETE /api/homework/:id` | Editor, Admin | Delete homework and its completions |
| `PUT / DELETE /api/homework/:id/completion` | Active users | Mark or unmark completion |
| `GET /api/admin/users` | Admin | List all users |
| `PATCH /api/admin/users/:id` | Admin | Approve/suspend user or change role |

## Setup & Running Locally

### 1. Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI, JWT_SECRET, CLIENT_URL, and ADMIN_* seed values
npm run seed
npm run dev
```

### 2. Frontend (`client/`)

```bash
cd client
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000
npm run dev
```

### 3. Running Backend Tests

```bash
cd server
npm test
```

## Known Limitations / Future Work (v2 Roadmap)

- **Seaport & Multi-Ship Classrooms (Google Classroom-style):**
  - **Port Admin (`/admin`):** Approves requested Ships, auto-generates unique Ship Codes, and brings Ships online to sail.
  - **Capitan (`/capitan`):** *(Pirates of the Caribbean Easter egg)* Requests a Ship, manages its Crew (3–10 moderators) and Sailors, manages Semesters/Subjects, and inherits Crew permissions.
  - **Crew (`/crew`):** CRUD daily homeworks, CRUD subject documents, and approve/reject Sailor homework proposals.
  - **Sailor (`/student`):** Joins multiple Ships via Ship Code, views boards/calendars, tracks completions, and submits homework proposals for Crew review.
- **Subject Document Storage (Backblaze B2 + Cloudflare):** Direct presigned uploads to Backblaze B2 (10 GB free) served through Cloudflare CDN (Bandwidth Alliance = zero egress fees), with lightweight metadata in MongoDB.
- **Bidirectional Account Linking & Cost-Free Forgot Password:** Link Google Sign-In to Email/Password accounts (and vice versa), plus Resend/Gmail SMTP reset emails (`"Sail Sheets built with 💛 by Sam Josh"`) and Port Admin fallback reset tokens.
- **Cartoon Role Home Page:** Public landing page with custom cartoon pirate depictions of Port Admin, Capitan, Crew, and Sailor.

## AI Development Experience (Code0)

I used the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) with free OpenRouter models. Other AI tools were also used to plan and build the app.

### 1. Debugging: completion routes returned 404
- **Asked:** fix `PUT` / `DELETE /api/homework/:id/completion`, giving the suspected cause (the path was declared both at the mount and inside the router).
- **Code0 did:** changed both paths in `server/routes/completion.js` to `/`.
- **I verified:** <tick and untick a task in the app, then write what you saw>
- **Outcome:** the URL now matches the route.

### 2. Testing: completion toggle
- **Asked:** add a test where an active student marks and unmarks homework, then run the tests.
- **Code0 did:** found that this test was already in `server/tests/homework.test.js`, did not add a duplicate, and ran `npm test` (it reported 15 passing).
- **I verified:** <run npm test yourself and write the result>
- **Outcome:** the completion endpoints are covered by a test.

### 3. Understanding: authentication and roles
- **Asked:** explain how a request passes through the auth and role middleware.
- **Code0 did:** explained that `authMiddleware` checks the JWT and loads the user, `requireActive` rejects inactive users, and `requireRole` checks the role.
- **I verified:** <compare with server/middleware and write what you confirmed>
- **Outcome:** I can trace a request from token to route handler.

**A limitation I hit:** when asked to update this README, Code0 tried to insert made-up deployment URLs and demo credentials. I rejected the edit.
