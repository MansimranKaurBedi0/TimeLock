# ⏳ Time Lock

> A digital capsule that unlocks only when you achieve your goal.

## What is Time Lock?

Time Lock lets you write letters, save photos, videos, and memories for your future self,
and lock them behind a goal. The capsule stays sealed until you actually achieve
what you set out to do.

Unlike a regular time capsule that opens on a date, a Time Lock capsule opens on an **achievement**.

## Example use cases

- Write a letter to yourself that opens when you **land your first job**
- Save a "before" photo that unlocks when you **hit your fitness goal**
- Record a voice note for the day you **graduate**
- Store a message for when you **finish your first marathon**

## Core features (planned)

- [ ] Create a capsule with an unlock condition
- [ ] Add content: letters, images, videos, voice notes, files
- [ ] Capsule stays locked until its unlock condition is met
- [ ] Three unlock conditions: goal + AI-verified proof, time period, or secret code (see [Design decisions](#design-decisions))
- [ ] Automatic fallback unlock for goal capsules, so nothing stays locked forever
- [ ] Add more content to a locked capsule without being able to open or view it
- [ ] View all capsules, locked and unlocked

## Tech stack

**MERN**, see [Design decisions](#design-decisions):

| Layer | Choice |
|---|---|
| Frontend | React |
| Backend | Node.js + Express |
| Database | MongoDB (Atlas) |
| File storage | Cloudinary |
| Auth | Custom JWT (email + password) |
| AI proof check | Google Gemini API |
| Email | Resend |
| Scheduled jobs | Vercel Schedules |
| Encryption | AES-256-GCM (server-side) |
| Hosting | Vercel (frontend + backend) |

## Project status

🚧 Milestone 3 (capsules) is built and works locally: users can create all three capsule types, add letters and see their dashboard. Gift capsules open with a link and a secret code. Goal capsules open when the user writes how they completed the goal. Image and certificate uploads, and the AI proof check, come later. The first Vercel deploy, with MongoDB Atlas, is still to do.

## Run it locally

Needs Node.js 22.12 or newer and a MongoDB server running on your computer. MongoDB Compass can connect to
`mongodb://127.0.0.1:27017` to browse the data.

```bash
npm run setup          # install everything
cp .env.example .env   # then set JWT_SECRET and ENCRYPTION_KEY (the file says how)
npm run dev            # client on http://localhost:5173, server on http://localhost:5001
```

Without a `RESEND_API_KEY`, email links (verification, password reset) are printed in the server terminal instead of being sent.

Other commands: `npm test` (needs the local MongoDB; uses its own throwaway database), `npm run lint`, `npm run build`.

## Build plan

### Data model (MongoDB)

**User**

| Field | Notes |
|---|---|
| `name`, `email` | email is unique |
| `password` | hashed with bcrypt |
| `emailVerified` | must be true before creating capsules |
| `verifyToken`, `resetToken` | one-time tokens for email links, with expiry |

**Capsule**

| Field | Notes |
|---|---|
| `owner` | ref → User |
| `title` | shown even while locked |
| `unlockType` | `goal` \| `time` \| `code` |
| `goal` | `{ text, expectedMonths }`, goal capsules only; fixed at creation |
| `completionMessage` | how the user completed the goal, encrypted; goal capsules only |
| `unlockAt` | `time`: chosen date · `goal`: created + expectedMonths × 1.5 · `code`: none |
| `secretCode` | hashed with bcrypt, code capsules only |
| `isUnlocked` | becomes true when the goal is completed or the secret code is accepted |
| `notified` | unlock email sent? (milestone 6) |

**CapsuleItem** (letters and images inside a capsule; can be added while locked)

| Field | Notes |
|---|---|
| `capsule` | ref → Capsule |
| `type` | `letter` \| `image` |
| `text` | the encrypted letter, saved as `iv:tag:encryptedText` (AES-256-GCM) |
| `cloudinaryId` | private asset ID for images (milestone 4) |
| `createdAt` | when it was added |

**ProofAttempt** (each certificate upload for a goal capsule)

| Field | Notes |
|---|---|
| `capsule` | ref → Capsule |
| `cloudinaryId` | the uploaded proof |
| `aiResult` | `{ matchesGoal, nameMatches, dateAfterCapsule, looksEdited, confidence, reason }` |
| `accepted` | final decision made by the backend rules |

### Folder structure (planned)

```
time-lock/
├── client/                 # React (Vite)
│   └── src/
│       ├── pages/          # Login, Signup, Dashboard, CreateCapsule, Capsule, OpenWithCode
│       ├── components/
│       ├── context/        # AuthContext: who is logged in
│       └── api.js          # sends requests to the backend
├── server/                 # Express
│   ├── config/db.js        # MongoDB connection
│   ├── models/             # User, Capsule, CapsuleItem, ProofAttempt
│   ├── controllers/        # the logic for each route
│   ├── routes/             # auth, capsules, proof, jobs
│   ├── middleware/         # auth check
│   ├── utils/              # sendEmail, encryption, Cloudinary, Gemini
│   ├── app.js              # Express app (Vercel's entry point)
│   └── server.js           # starts the app locally
├── vercel.json             # routes /api to server, everything else to client
├── .env.example            # every variable the app needs, with no real values
└── README.md
```

### Milestones

1. **Setup:** client and server scaffolds, MongoDB Atlas connection, `.env.example`, a "hello world" deployed to Vercel
2. **Auth:** signup, login, logout, JWT cookie, email verification and password reset through Resend
3. **Capsules:** create a capsule of any of the three types, add encrypted letters, dashboard, server-side lock check
4. **Images:** private Cloudinary uploads, signed URLs only after unlock
5. **Unlock flows:** time and fallback unlock, secret-code page (rate-limited against guessing), proof upload checked by Gemini
6. **Notifications:** `/api/jobs/unlock-emails` triggered by Vercel Schedules, unlock emails
7. **Polish and launch:** responsive UI, input validation, tests, custom domain, Resend domain, Gemini paid tier

## Design decisions

A log of key decisions made while building Time Lock, and why.

### 1. Unlock model

**Status:** ✅ Decided

When creating a capsule, the user picks **one** of three unlock conditions:

#### a) Goal + proof (AI-verified)

- The user writes a goal (e.g. "Get my B.Tech degree") and an **expected completion time** (e.g. 4 years).
- To unlock, the user uploads proof: a certificate, an offer letter, or anything valid that shows the goal is done.
- **For now (until uploads are built):** the user writes a short message about how they completed the goal, and the
  capsule opens. This is only a promise by the user, nothing checks it yet. The message is saved with the capsule.
- AI analyses the proof: does it match the goal, and does it look genuine? If yes, the capsule unlocks.
- **Fallback:** if the goal is never achieved, the capsule opens automatically at
  *expected time + 50% buffer* (4 years → opens after 6 years; 1 year → after 18 months).
- The expected time is **fixed at creation** and cannot be increased or decreased later.

#### b) Time period

- No goal. The capsule simply opens on its own after a chosen time (e.g. 10 years from now).

#### c) Secret code

- Made as a **gift for someone else**: the creator sets a secret code and shares it with a friend or family member,
  who enters the code to open the capsule.
- The person opening it **does not need an account**, only the link and the code. After it is opened, the creator can read it too.
- Only 10 tries are allowed every 15 minutes, so nobody can guess the code.
- The code is stored hashed, never as plain text.

**Why:** Different capsules need different keys. A certificate fits "finish my degree", a date fits
"open in 10 years", and a code fits a capsule meant to be opened by choice or handed to someone.
The fallback on goal capsules makes sure nothing stays locked forever, and fixing the expected
time at creation stops anyone from shortening it to open a capsule early. If the goal is reached
sooner, uploading proof opens the capsule anyway.

**Note on AI checks:** AI checks that the proof matches the goal (name, course, dates after the capsule
was created, signs of editing). It cannot guarantee that a document is not forged.

**Other options considered:** self-declared unlock without proof, witness approval by friends,
and automatic checks via external apps (e.g. a fitness app or GitHub). Left out for now.

### 2. Platform

**Status:** ✅ Decided

**Decision:** Build a **responsive web app** first, one that works well in phone and laptop browsers.

**Why:** It is the fastest to build and ship, needs a single codebase, and needs no app store approval.
Unlock alerts can still go out by email and browser notifications. A native mobile app can come later if needed.

**Other options considered:** a native mobile app (Android/iOS), and both at once. Left for later.

### 3. MVP scope

**Status:** ✅ Decided

**In the first version (v1):**

- Sign up and log in with email verification and password reset
- Create a capsule with a title, a text letter and images
- All three unlock conditions: goal + AI-verified proof, time period, secret code
- Automatic fallback unlock at expected time + 50%
- **Add content to a locked capsule:** the user can keep adding letters and images, but cannot open or view
  anything inside until the capsule unlocks (like dropping letters into a sealed box)
- Dashboard of all capsules, locked 🔒 and unlocked 🔓
- Email when a capsule unlocks

**Later (v2+):** video and voice notes, countdown timers and themes, mobile app.

**Why:** v1 covers the core idea end to end. Video and voice need heavier upload and storage handling,
so they wait until the basics work.

### 4. Tech stack: MERN

**Status:** ✅ Decided

**Decision:** MongoDB, Express, React, Node.js.

**Why:** One language (JavaScript) across frontend and backend. MongoDB's flexible documents suit capsules,
whose shape differs by unlock condition (a goal capsule has a goal and expected time, a code capsule has a hashed code).

### 5. File storage: Cloudinary

**Status:** ✅ Decided

**Decision:** Images and proof documents are stored in **Cloudinary**. MongoDB stores only each file's
Cloudinary ID and metadata, never the file itself.

**Privacy rule:** capsule files are uploaded as **private** (authenticated) assets. The backend creates a
short-lived signed URL only when the capsule is unlocked and the request comes from someone allowed to open it.
While a capsule is locked, no URL to its files is ever sent to the browser.

**Why:** Easy to use from Node.js, a free tier that does not expire, and built-in image resizing.
Signed URLs keep locked content hidden even if someone guesses or finds a file link.

**Other options considered:** AWS S3 (more setup with IAM and bucket policies; free tier lasts 12 months).

### 6. Auth: custom JWT

**Status:** ✅ Decided

**Decision:** Build authentication ourselves with email + password.

- Passwords hashed with **bcrypt**
- A **JWT** in an httpOnly cookie identifies the logged-in user for 7 days
- Logins, signups and email requests are rate-limited
- **Email verification** at signup (link valid 24 hours), because unlock alerts arrive years later and must reach a real inbox.
  Users can log in before verifying, but cannot create capsules until they do
- **Forgot password** via a one-time email link (valid 1 hour)
- Google sign-in can be added later (v2)

**Why:** Building auth by hand teaches how it works end to end, costs nothing and adds no third-party dependency.

**Other options considered:** Clerk / Auth0 (faster to set up, but less learning and paid at scale).

### 7. AI proof check: Google Gemini

**Status:** ✅ Decided

**Decision:** Use the **Google Gemini API** to check uploaded proof.

**How it works:**

1. The user uploads a certificate or document for a goal capsule.
2. The backend sends the file, the goal and the user's name to Gemini and asks for a JSON answer:
   does it match the goal, does the name match, is it dated after the capsule was created, does it look edited,
   plus a confidence score and a reason.
3. **The backend decides**, not the AI: the capsule unlocks only if every check passes and confidence is above
   a set threshold (e.g. 0.8). Otherwise the user sees the reason and can upload again.

**Free tier vs paid:** development and testing use Gemini's free tier, **with sample or dummy documents only**,
because free-tier data may be used by Google to improve its products. Before real users upload real certificates,
switch to the paid tier.

**Design rule:** all AI code lives in one module (`utils/checkProof.js`), so the provider can be swapped later.

**Why:** Gemini has a free tier for development and reads both images and PDFs.

**Other options considered:** Claude API and OpenAI (no free tier).

### 8. Scheduled unlock and email: scheduled job + Resend

**Status:** ✅ Decided

**Unlock check:** every capsule stores an `unlockAt` date (the chosen date, or expected time + 50% for goal capsules).
Whether a capsule is open is worked out on each request (`now >= unlockAt`, or proof accepted, or correct code),
so no timer has to fire at the exact moment and a server restart changes nothing.

**Unlock emails:** a scheduled job runs regularly (hourly if the plan allows), finds capsules whose `unlockAt`
has passed and whose email has not been sent, sends the email and marks them `notified`. If a run is missed,
the next one catches up. The logic lives in one function, `sendUnlockEmails()`, triggered by Vercel Schedules
(see decision 10). A late run only delays the email: the capsule itself always opens on time.

**Email service:** **Resend** sends all emails: verification, password reset and unlock alerts.
All email code lives in one module (`utils/sendEmail.js`).

**Why:** Resend has a free tier, a simple Node SDK and good inbox delivery. It needs a verified domain,
which will be set up at deployment; development uses Resend's test sender.

**Other options considered:** Nodemailer + Gmail (free, no domain needed, but daily limits and spam risk).

### 9. Security: server-side encryption

**Status:** ✅ Decided

**Decision:** Capsule letters are encrypted by the backend with **AES-256-GCM** before they are saved to MongoDB,
and decrypted only when an unlocked capsule is opened.

- The encryption key lives in an environment variable (`.env`), never in the database or the repo.
  If this key is lost or changed, old letters cannot be read any more, so keep a safe copy
- All traffic uses HTTPS
- Files stay private in Cloudinary behind signed URLs (see decision 5)
- Locked content is never sent to the browser; the check happens on the server

**Why:** Capsules open years later, when forgotten passwords are common. With server-side encryption a password
reset never loses a capsule, gift codes and adding content to a locked capsule stay simple, and a leaked database
shows only ciphertext.

**Trade-off:** someone with access to both the server and the key could technically read letters.

**Other options considered:** end-to-end encryption in the browser (strongest privacy, but a forgotten password
loses the capsule forever). May come later as an opt-in "extra private" capsule.

### 10. Deployment: Vercel + MongoDB Atlas

**Status:** ✅ Decided

**Decision:**

- **Vercel** hosts both the React frontend and the Express backend in one project, deployed on every push to GitHub,
  using [Vercel Services](https://vercel.com/docs/services) (currently in beta)
- **MongoDB Atlas** (free tier) hosts the database for the deployed app; local development uses a MongoDB server
  on the developer's computer
- **Vercel Schedules** calls `/api/jobs/unlock-emails` on a schedule to run `sendUnlockEmails()`
- Secrets (database URL, JWT secret, encryption key, Cloudinary, Gemini and Resend keys) are set as Vercel environment variables

**Why:** One platform for frontend and backend, a free plan, automatic deploys and no sleeping server.

**Other options considered:** frontend on Vercel with the backend on Render (classic MERN split, but Render's
free server sleeps when idle, so scheduled jobs would not run reliably).
