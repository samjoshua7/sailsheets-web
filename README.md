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
- **Daily Homework Board (`Works` & `No Works`):** Subjects with tasks appear in **Works**; subjects without tasks appear in **No Works** (`"No work today!"`).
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

## Known Limitations / Future Work

- **Semester & Subject Management UI:** Semesters and subjects are currently seeded via `server/seed.js` rather than edited in the UI.
- **Homework Approval Queue:** Editors and admins publish homework directly without a separate review queue.
- **Account Recovery & Extras:** Forgot-password flow, push/email notifications, and file attachments are out of scope for this release.

## AI Development Experience (Code0)

*Developed with assistance from the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0). Document 3–5 specific tasks below (what you asked Code0, what you independently verified, and the final outcome):*

1. **Task 1 (Completion routes):** *Add your notes from `CODE0_LOG.md` here.*
2. **Task 2 (Date navigation):** *Add your notes from `CODE0_LOG.md` here.*
3. **Task 3 (Validation tests):** *Add your notes from `CODE0_LOG.md` here.*
4. **Task 4 (Debugging):** *Add your notes from `CODE0_LOG.md` here.*
