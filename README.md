# SailSheets Web

![SailSheets Banner](assets/sail-sheets-launcher-banner.png)

A collaborative, pirate-themed college homework diary built on the **MERN stack** (MongoDB, Express.js, React.js, Node.js). SailSheets replaces cluttered class group chats with a single daily subject-wise homework board where class editors and admins post assignments and every student tracks their own completion across devices.

## Features & Functionality

- **Registration & Admin Approval Gate:** New accounts register as `student` with `status: "pending"` and cannot access the homework board until an `admin` activates them.
- **Role-Based Access Control (`student` | `editor` | `admin`):**
  - `student`: View the daily homework board, monthly calendar, and toggle personal completion checkboxes.
  - `editor`: Create, edit, and delete daily homework for any subject.
  - `admin`: All editor permissions plus the **Crew Roster** (`/admin`) to approve/suspend users and change roles (with self-demotion/self-suspension protection).
- **Daily Homework Board (`Works` & `No Works`):** Subjects with tasks appear in **Works** (`"Today's haul: N tasks"` with subject code badges and a gold `"X MARKS THE SPOT"` stamp on completed items); subjects without tasks appear in **No Works**.
- **Monthly Calendar (`/calendar`):** Full 7-column month grid showing daily task counts; clicking any date opens that day's board directly (`/?date=YYYY-MM-DD`).
- **Light & Dark Themes (`/settings`):** Light (parchment + nautical-chart grid) and Dark (night sea) CSS-variable themes with `localStorage` persistence, plus an installable PWA prompt.
- **Profile & Responsive Navigation (`/profile`):** Desktop left side nav, mobile fixed bottom bar, confirmation modal on Logout, and standalone PWA manifest.
- **Local-Time Date Navigation:** Previous/Next day buttons, date picker, and Jump to Today built with local calendar dates (`YYYY-MM-DD`) to prevent UTC offset shifts.
- **Synced Per-User Completions:** Stored in MongoDB (`Completion` collection) instead of local storage. Editing a homework's task text or deleting it automatically clears stale completions.
- **Cold-Start Wake-Up Screen:** Pings `/api/health` on load; if the backend is waking up (e.g., on Render free tier), displays `"Waking the ship..."` with an elapsed seconds counter and a Retry option.

## Technologies Used

- **Database:** MongoDB + Mongoose (`^8.9.5`)
- **Backend:** Node.js, Express.js (`^4.21.2`), JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Frontend:** React (`^19.0.0`), Vite (`^6.1.0`), React Router DOM (`^7.1.5`), Tailwind CSS v4 (`^4.0.0`)
- **Testing:** Jest (`^30.5.2`), Supertest (`^7.3.2`), `mongodb-memory-server` (`^12.0.0`)

## Application Architecture

```text
sailsheets-web/
├── assets/                     # Brand banner, icons, and README screenshots
├── client/                     # React + Vite frontend
│   ├── public/                 # App icons and PWA assets
│   ├── src/
│   │   ├── api/client.js       # Fetch wrapper + typed API helpers
│   │   ├── components/         # DateNav, HomeworkModal, InstallPrompt,
│   │   │                       # LogoutConfirmModal, MobileBottomNav, Navbar,
│   │   │                       # NavIcon, ServerWakeGate, SideNav
│   │   ├── config/navItems.js  # Shared navigation configuration
│   │   ├── context/            # AuthContext, InstallContext, ThemeContext
│   │   ├── pages/              # AdminPanel, AuthPage, CalendarPage,
│   │   │                       # HomeworkBoard, ProfilePage, SettingsPage
│   │   └── utils/date.js       # Local YYYY-MM-DD date helpers
│   └── vercel.json             # SPA rewrite to index.html
└── server/                     # Node.js + Express backend
    ├── config/db.js            # Mongoose connection
    ├── middleware/             # authMiddleware, roleMiddleware, errorHandler
    ├── models/                 # User, Semester, Homework, Completion
    ├── routes/                 # /api/auth, /api/homework, /api/completion, /api/admin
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

## Setup & Installation Instructions

### Prerequisites
- Node.js (LTS) and npm
- A MongoDB connection string (MongoDB Atlas or local MongoDB instance)

### 1. Clone & Configure Backend (`server/`)

```bash
git clone https://github.com/samjoshua7/sailsheets-web.git
cd sailsheets-web/server
npm install
cp .env.example .env
```

Edit `server/.env` with your `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (`http://localhost:5173`), and `ADMIN_*` seed credentials, then seed the initial admin and semester:

```bash
npm run seed
```

### 2. Configure Frontend (`client/`)

```bash
cd ../client
npm install
cp .env.example .env
```

Ensure `client/.env` points to your backend:

```env
VITE_API_URL=http://localhost:5000
```

## Instructions to Run the Application

### Option A: Start Both Servers (Windows Quick Launcher)
From the repository root, run:

```bat
start_dev_servers.bat
```

### Option B: Start Manually in Two Terminals

**Terminal 1 — Backend (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

### Running Backend Tests

```bash
cd server
npm test
```

Latest verified run: **3 test suites passed, 15/15 tests passed** (`tests/homework.test.js`, `tests/admin.test.js`, `tests/auth.test.js` using `mongodb-memory-server`).

## Screenshots

### Login & Registration
![Login Page](assets/screenshots/01-login.png)

### Daily Homework Board (Light & Dark Themes)
![Homework Board Light](assets/screenshots/02-homework-board.png)
![Homework Board Dark](assets/screenshots/08-homework-board-alt-theme.png)

### Add / Edit Homework Modal
![Homework Modal](assets/screenshots/03-homework-modal.png)

### Monthly Calendar
![Monthly Calendar](assets/screenshots/04-calendar.png)

### Admin Crew Roster
![Admin Crew Roster](assets/screenshots/05-admin-panel.png)

### Profile, Settings & Responsive Mobile View
| Profile | Settings | Mobile View |
|---|---|---|
| ![Profile](assets/screenshots/06-profile.png) | ![Settings](assets/screenshots/07-settings.png) | ![Mobile](assets/screenshots/09-mobile-board.png) |

## AI Development Experience (Code0)

I used the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) (`frigga.code0`) during development alongside other AI tools for planning and building the app. Here are four specific tasks where Code0 was used:

### 1. Debugging: Completion Routes Returned 404
- **What Code0 helped with:** Asked Code0 to fix `PUT` and `DELETE /api/homework/:id/completion`, pointing out that the path was declared both at the router mount and inside the route handlers. Code0 updated both handlers in `server/routes/completion.js` to `'/'` (with `mergeParams: true`).
- **Independently verified:** Inspected `server/routes/completion.js` to confirm `router.put('/', ...)` and `router.delete('/', ...)` use `req.params.id`, and verified toggling completion in the running WorkBoard UI (`Done: 1 / 3` counter and `"X MARKS THE SPOT"` stamp).
- **Outcome:** Completion endpoints resolve cleanly at `/api/homework/:id/completion` and persist per-user state in MongoDB.

### 2. Testing: Completion Toggle Integration Test
- **What Code0 helped with:** Asked Code0 to add a test where an active student marks and unmarks homework, then run the test suite. Code0 checked `server/tests/homework.test.js`, identified that the test case was already implemented, avoided adding a duplicate, and ran `npm test`.
- **Independently verified:** Ran `npm test` (`jest --runInBand`) in `server/` and confirmed all 3 suites and 15/15 tests pass.
- **Outcome:** Avoided redundant test code and confirmed full pass status for the completion endpoints.

### 3. Code Comprehension: Authentication & Role Middleware Flow
- **What Code0 helped with:** Asked Code0 to trace how a protected request passes through authentication and role-based access middleware. Code0 explained the `authMiddleware` -> `requireActive` -> `requireRole` chain.
- **Independently verified:** Read `server/middleware/authMiddleware.js` (verifies `Bearer` JWT with `JWT_SECRET` and fetches `User` without `passwordHash`) and `server/middleware/roleMiddleware.js` (`requireActive` enforces `status === 'active'` with HTTP 403; `requireRole(...roles)` enforces role membership with HTTP 403).
- **Outcome:** Full confidence in explaining and auditing the server-side authorization pipeline.

### 4. Documentation Guardrail: Catching & Rejecting Hallucinated Details
- **What Code0 helped with:** Asked Code0 to draft updates for `README.md`. Code0 attempted to insert fabricated deployment URLs and demo credentials.
- **Independently verified:** Reviewed the diff, rejected the fabricated entries, and replaced them with verified local setup steps, actual test counts, and real screenshots captured from the running application.
- **Outcome:** Kept repository documentation accurate and grounded in verified code and outputs.

## Known Limitations & Future Roadmap (v2)

- **Multi-Classroom ("Seaport & Ships") Support:** Currently scoped to a single active semester; v2 plans to add multi-classrooms with Ship Codes, Port Admin approval, and Sailor homework proposals.
- **Subject Document Storage:** Planned integration with Backblaze B2 + Cloudflare CDN for subject notes/PDFs.
- **Self-Service Password Reset & Account Linking:** Planned bidirectional linking between Google Sign-In and Email/Password accounts plus SMTP password reset.
