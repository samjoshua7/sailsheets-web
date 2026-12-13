# SailSheets Web — Agent Instructions

This repository is the **MERN stack web rebuild** of [Sail-sheets](https://github.com/samjoshua7/Sail-sheets) (originally an Android/Firebase college homework diary), built for the **Frigga Cloud Software Developer Intern** technical assessment (see `technical_assessment.txt`).

## 1. Project Goal & Scope
Build a clean, functional, well-tested **collaborative college homework diary** ("Google Classroom-lite" with a pirate theme) that:
1. Solves a practical student workflow problem (tracking daily subject-wise homework without group-chat clutter).
2. Satisfies every requirement in `technical_assessment.txt` within a 72-hour window.
3. Completes the missing features from the Android app (Admin approval dashboard, synced per-user task completion, clean web UI).

## 2. Required Tech Stack
- **Database**: MongoDB with Mongoose
- **Backend**: Node.js + Express.js (REST API, JWT auth, input validation, centralized error handling)
- **Frontend**: React.js (Vite, React Router, Tailwind CSS)
- **Testing**: Jest + Supertest (backend API & validation tests)

*(Do not introduce unrelated stacks or replace MongoDB/Express/React/Node.)*

## 3. Target Repository Structure
```text
sailsheets-web/
├── client/                 # React (Vite) frontend
│   └── src/
│       ├── api/            # API client + auth token handling
│       ├── components/     # Reusable UI components (cards, modals, date nav)
│       ├── context/        # AuthContext (user, role, token)
│       └── pages/          # Login/Register, HomeworkBoard, AdminPanel
├── server/                 # Node.js + Express backend
│   ├── config/             # DB connection & environment config
│   ├── middleware/         # authMiddleware, roleMiddleware, errorHandler
│   ├── models/             # User, Semester, Homework, Completion
│   ├── routes/             # /api/auth, /api/semesters, /api/homework, /api/admin
│   └── tests/              # Jest + Supertest integration tests
├── AGENTS.md               # Shared instructions for all AI agents
├── CLAUDE.md               # Claude-specific entry point
└── technical_assessment.txt
```

## 4. Core Domain Model & Roles
- **User**: `fullname`, `email` (unique, lowercase), `passwordHash`, `role` (`"student" | "editor" | "admin"`), `status` (`"pending" | "active"`).
  - New registrations default to `role: "student"` and `status: "pending"`, and cannot access the homework board until approved (`status: "active"`) by an `"admin"`.
- **Semester**: `name` (e.g., `"2025-26 Odd"`), `isCurrent` (boolean), `subjects` (`[{ _id, code, name }]`).
- **Homework**: `semesterId`, `subjectId`, `date` (`YYYY-MM-DD`), `task`, `editedBy`, `editedAt`.
  - Unique index on `{ semesterId, subjectId, date }`.
  - `"editor"` and `"admin"` users can create, update, and delete homework directly.
  - Daily view groups subjects into **Works** (has task) and **No Works** (`"No work today!"`).
- **Completion**: `userId`, `homeworkId` (unique index on both; presence of a record means `"done"`). Replaces Android `SharedPreferences` so checkboxes sync across devices.

## 5. Engineering & Code Quality Standards
- **Validation & Error Handling**: Validate all request payloads at API boundaries; return consistent JSON error responses (`{ message, errors? }`) via a centralized Express error middleware.
- **Security**: Never commit `.env`, secrets, or credentials. Hash passwords with `bcryptjs` and sign JWTs with `jsonwebtoken`. Enforce role checks server-side on every protected route.
- **Clean Code**: Keep functions small, modular, and readable. Avoid duplicating logic across routes or components.
- **Verification**: Run tests and verify API responses/DB operations after changes. Never claim a test or feature works unless verified.
- **Explainability**: Every component and endpoint must be clean and straightforward enough for the author to explain in an interview.

## 6. Assessment-Specific Reminders
- **Code0 VS Code Extension (`frigga.code0`)**: The user is required to use Code0 during development and document **3–5 specific development activities** (what Code0 helped with, what was independently verified, and the final outcome) in `README.md`.
- **README.md**: Must include project description, features, tech stack, architecture, setup/run instructions, screenshots/demo, known limitations, and the Code0 AI development experience section.
