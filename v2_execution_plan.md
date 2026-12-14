# SailSheets v2 — Architecture & Execution Plan

> **Status:** Planning & documentation phase (no code changes yet).

---

## 1. Core Concept: The Seaport & Multi-Ship Classroom Model
SailSheets v2 evolves from a single-class diary into a **Google Classroom-style collaborative platform** with a Blazing Pirates theme:
- **Seaport (`/admin`)**: Global hub managed by the **Port Admin**.
- **Ships**: Individual classrooms/cohorts (e.g., `CSE 3A`, `ECE 2B`).
  - Anyone can **request a new Ship**, or the **Port Admin** can create one directly and allocate a **Capitan**.
  - A requested Ship starts as `status: "pending"` and is **offline**. Only when the **Port Admin** approves it does the Ship receive a unique auto-generated **Ship Code** (e.g., `SHIP-7K9P`) and go `active` ("ready to sail") so Sailors and Crew can discover/join it.
- **Multi-Ship Membership**: Users can join **multiple Ships** using Ship Codes (like Google Classroom) and switch between active Ships from the navigation/board.
- **Semesters & Subjects per Ship**: Each Ship owns its own Semesters and Subjects (replacing the single global `Semester`).

---

## 2. Role-Based Access Control (RBAC)

| Role | Scope | Capabilities |
|---|---|---|
| **Port Admin** (`/admin`) | Global (Seaport) | Create/approve/archive Ships, auto-generate unique Ship Codes, allocate Capitans, view Seaport analytics, issue fallback password-reset tokens. |
| **Capitan** (`/capitan`) *(Pirates of the Caribbean Easter egg!)* | Per-Ship | Requests a Ship (or is assigned by Port Admin); manages that Ship's **Crew** (3–10 moderators) and **Sailors** (promote/demote/remove); manages Semesters & Subjects for the Ship; inherits all **Crew** permissions. |
| **Crew** (`/crew`) | Per-Ship | 3–10 class moderators per Ship; CRUD daily **Homeworks**, CRUD **Subject Documents**, and approve/reject **Sailor Homework Proposals**. |
| **Sailor** (`/student`) | Per-Ship | Joins Ships instantly via **Ship Code**; views daily **WorkBoard** & **Calendar**; toggles personal completions; submits **Homework Proposals** to the Crew approval queue. |

> **Easter Egg Note:** `"Capitan"` (inspired by *Pirates of the Caribbean*) is used intentionally in the UI, route (`/capitan`), and role badge as a fun Easter egg.

---

## 3. Data Model Additions (MongoDB / Mongoose)

1. **`Ship`**
   - `name`, `description`, `shipCode` (unique, uppercase, auto-generated on Port Admin approval)
   - `status`: `'pending' | 'active' | 'archived'`
   - `requestedBy` (`User`), `capitanId` (`User`)
2. **`ShipMembership`** (replaces single global `User.role` for classroom permissions)
   - `userId`, `shipId`, `role`: `'capitan' | 'crew' | 'sailor'`, `joinedAt`
   - Unique index on `{ userId, shipId }`
   - `User.isPortAdmin` (boolean, or `User.role === 'admin'` for Seaport access)
3. **`Semester` & `Homework`**
   - Add `shipId` (`ObjectId` ref `Ship`) to `Semester` and `Homework` so all boards, calendars, and completions are scoped per Ship.
4. **`HomeworkProposal`** (Sailor request queue)
   - `shipId`, `semesterId`, `subjectId`, `date` (`YYYY-MM-DD`), `task`, `proposedBy` (`User`), `status`: `'pending' | 'approved' | 'rejected'`, `reviewedBy` (`User`), `reviewedAt`
5. **`SubjectDocument`** (Media/file metadata)
   - `shipId`, `semesterId`, `subjectId`, `title`, `fileName`, `mimeType`, `sizeBytes`, `fileKey` (B2 object key), `publicUrl` (Cloudflare CDN URL), `uploadedBy` (`User`)

---

## 4. Auth, Account Linking & Cost-Free Forgot Password

- **Open Registration + Google Sign-In**:
  - New users register immediately with `status: "active"` (or sign in via Google `googleUid`).
  - Access to class data is gated by **Ship Code** (for Sailors/Crew) or **Port Admin Ship Approval** (for Capitans).
- **Bidirectional Account Linking** (in Profile / Settings):
  - Email/Password users can click **`[Link my Google Account]`** to attach `googleUid` (verifying Firebase/Google ID token and checking email/UID uniqueness).
  - Google Sign-In users can click **`[Set Email/Password]`** to set a `passwordHash` so they can log in with either method.
- **Cost-Free Forgot Password**:
  - **Primary**: **Resend free tier** (3,000 emails/month) or **Gmail App Password SMTP** (`nodemailer`) sending a 15-minute signed reset link (`crypto.randomBytes(32)` hashed in DB).
  - **Email Footer**: Professionally formatted HTML/text email ending with:
    `Sail Sheets built with 💛 by Sam Josh`
  - **Fallback**: Port Admin can generate a one-time reset code/link from `/admin` if email delivery is unavailable.

---

## 5. File & Media Storage Architecture (Backblaze B2 + Cloudflare)

### Why not MongoDB or Render Disk?
- **Render free tier** uses an ephemeral filesystem — uploaded files are wiped on every restart/deploy.
- **MongoDB Atlas free tier** is capped at **512 MB** — storing PDFs/slides in GridFS fills it quickly.

### Recommended Stack: Backblaze B2 + Cloudflare (Bandwidth Alliance)
- **Storage**: **Backblaze B2** (10 GB free storage, S3-compatible API).
- **Egress**: **Cloudflare** in front of the B2 bucket via the **Bandwidth Alliance** gives **0 egress fees** (free unlimited reads/downloads for students) + edge caching that reduces B2 Class B read calls.
- **Upload Flow (Direct Presigned URL)**:
  1. Crew/Capitan requests `POST /api/ships/:shipId/documents/upload-url` with `{ fileName, mimeType, sizeBytes }`.
  2. Express validates role (`crew` or `capitan`), file size (e.g. max 15 MB), and MIME type, then generates a short-lived S3 presigned `PUT` URL via `@aws-sdk/client-s3`.
  3. Browser uploads directly to Backblaze B2 (zero file buffering on Render's free RAM).
  4. Browser calls `POST /api/ships/:shipId/documents` to save the `SubjectDocument` metadata in MongoDB.
- **Caveat to monitor**: B2 free tier includes 2,500 Class B (read) and 2,500 Class C (write/list) transactions per day — more than enough for a college class, and Cloudflare caching keeps Class B usage low.

---

## 6. Home Page & Cartoon Role Depictions
- Public/landing **Home Page** (`/`) clearly explains what SailSheets does and how Ships work.
- **4 Custom Cartoon Pirate Illustrations** (generated into `client/public/roles/`):
  - `port-admin.png` — **Port Admin** (Harbor Master approving ships & issuing codes)
  - `capitan.png` — **Capitan** (Ship leader managing Crew & Sailors — with subtle Easter egg nod)
  - `crew.png` — **Crew** (Subject moderators posting homework & documents)
  - `sailor.png` — **Sailor** (Students joining by Ship Code, ticking tasks & proposing updates)

---

## 7. Phased Implementation Roadmap
- **Phase 1 — Seaport, Ships & Auth**: `Ship` + `ShipMembership` models, Port Admin approval + auto-generated Ship Codes, Capitan/Crew/Sailor RBAC, Ship switcher, Google/Email account linking, and cost-free Forgot Password.
- **Phase 2 — Sailor Proposals & B2+Cloudflare Storage**: `HomeworkProposal` queue for Sailors + Crew approval, Backblaze B2 presigned upload + Cloudflare CDN `SubjectDocument` management.
- **Phase 3 — Cartoon Home Page & Polish**: Generate 4 cartoon role illustrations, build the descriptive Home Page, update Jest + Supertest suites, and verify mobile (360px) & desktop (1440px) PWA experience.
