# SailSheets v2: Execution Plan

Replaces v2_execution_plan.md. Reviewed against the v1 code on 14 Dec 2026.

## Gate 0: submit v1 first. No v2 work until the submission is sent.
Do v2 afterwards on a `v2` branch, so the submitted `main` stays as it was.

- [ ] Fix completion routes. `homework.js` mounts `/:id/completion` and `completion.js` repeats it, so
      `/api/homework/:id/completion` returns 404. Joshua fixes this with Code0.
- [ ] Add a test that calls PUT and DELETE on that URL. The current tests insert Completion records
      directly, which is why they miss the bug.
- [ ] In `/api/auth/google`: require `email_verified` and `firebase.sign_in_provider === 'google.com'`.
      When first linking Google to an existing password account, remove its `passwordHash`
      (otherwise someone who pre-registered that email keeps access).
- [ ] Deploy and test on the live links with a student and an admin account.
- [ ] README: live URLs, demo student login, screenshots, and only the Code0 tasks that really happened.
- [ ] Public repo, no `.env` files or secrets in it. Send the link.

## 1. Owner (Port Admin) security
- No passwords or email addresses in code. Server env: `OWNER_EMAILS` (comma separated).
  Joshua sets it in Render himself.
- Owner powers need BOTH: email in `OWNER_EMAILS` AND this session signed in with Google
  (put `authMethod` in the JWT). Password login never grants owner powers.
- Owner status is computed on each request, not stored, so no API can grant or remove it.
- Both owner Google accounts turn on 2-Step Verification (Google Authenticator or passkey)
  and keep backup codes. This is the second factor; do not build our own yet.
- Also lock down MongoDB, Render, Vercel, Firebase and GitHub accounts with 2FA. Access to any
  of them beats every check in the app.
- Keep an audit log of admin actions (who, what, when).

## 2. Model (changes to the raw plan)
- Ship: name, description, shipCode, status `pending|active|archived`, requestedBy, capitanId.
- ShipMembership: userId, shipId, role `capitan|crew|sailor`. Unique on userId + shipId.
  Exactly one capitan per ship. Crew maximum 10, no minimum.
- Semester, Homework, HomeworkProposal, SubjectDocument all carry shipId.
  One current semester per ship. Homework unique on shipId + semesterId + subjectId + date.
- User: drop the global editor role and pending status once migration is done. Add `tokenVersion`
  (bump on password reset or "log out everywhere").
- Migration script: create one default Ship, move v1 semesters and homework into it, turn v1
  editors into crew and active students into sailors. Back up with mongodump first.

## 3. Rules that close gaps
- Ship isolation is the top rule. One middleware loads the membership for `:shipId`, and every
  query filters by that shipId, including routes that take a homework or document id.
  Test that a member of Ship A gets 403 or 404 for every Ship B route.
- Ship codes: at least 6 random characters without look-alikes (0/O, 1/I). Capitan can
  regenerate the code and remove members. Rate limit joining.
- Capitan cannot leave without transferring; Port Admin can reassign.
- Limit pending ship requests per user and pending proposals per sailor.
- Approving a proposal for a slot that already has homework must show both texts and ask.
- Add rate limiting on auth routes, `helmet`, and a minimum password length of 8.

## 4. Account recovery
Render's free service blocks SMTP ports 25, 465 and 587, so Gmail SMTP will not work there.
Resend without your own verified domain only sends to your own address.
- v2: no reset emails. Recovery is Google sign-in (same verified email), plus a one-time reset
  link that an owner generates (random, stored hashed, 15 minutes, single use).
- Later, if a domain is bought: email reset through an HTTP email API.
- Account linking only from a logged-in session, same verified email, Google uid unique.

## 5. Documents
- Step A (ship first): crew save links (Google Drive etc.) with a title per subject. No cost.
- Step B (only if links are not enough): Backblaze B2 with a PRIVATE bucket.
  Members get a short-lived download URL after the membership check. A public CDN URL would let
  anyone with the link read class files. Cloudflare in front also needs your own domain.
- Server makes the object key. Allow PDF and images, max 15 MB, per-ship quota. Verify the
  uploaded size and type before saving metadata. Delete the object when the record is deleted.
  Configure bucket CORS. Check current B2 free limits before building.

## 6. Build order (each step ends with tests passing and Joshua able to explain it)
1. Owner security, auth hardening.
2. Ship + membership models, isolation middleware, isolation tests, migration.
3. Ship request, approval, join by code, ship switcher, member management.
4. Board and calendar per ship.
5. Sailor proposals and crew approval.
6. Documents, step A.
7. Home page with four ORIGINAL cartoon pirate illustrations (no film characters or likenesses),
   account linking, recovery links.
8. Documents, step B, only if needed.

## Rules for the agent
One step at a time. Stop for review after each. No new services without asking.
Never claim something works without running it.
