# صِلة — Sila

A platform from Oman that helps teens organise their own day and brings
them and their parents closer. Arabic first, right-to-left, mobile first.

## What works today

- Accounts for teens and parents (email and password, email confirmation).
- Families: a parent creates the family and shares an invite code; teens
  and a second parent join with it. A teen account cannot be used until it
  has joined a family.
- "مهامي": a teen plans, completes and deletes their own tasks for the day.
  Tasks carry no points and need no approval.
- Daily practice: one English reading question and one maths question per
  day, by age band, one answer each. Correct answers never reach the
  browser before the teen has answered.
- Points: a ledger written only by the database. So far, a correct
  practice answer earns 5.
- Startup challenges: a shared board of problems posted by startups. A teen
  browses the open ones, submits a link to their work (once per challenge),
  and can edit or withdraw it while the challenge is open. Judging and the
  reward are off-platform — see the decision below.
- Parent overview: a read-only view of how each teen planned today, their
  practice result, their points, and how many challenges they entered.
- "رفيق صِلة": an AI companion with two personas — one for teens, one for
  parents — grounded in the Omani context (values, customs, the family
  bridge, Vision 2040) with a child-safety layer that no prompt overrides.
  Each member has one private, rolling conversation; a teen's is private
  even from their parent. The model key is server-side only
  (`ANTHROPIC_API_KEY`); without it the companion says it is off and the
  rest of the app keeps working. The Omani knowledge base
  (`src/features/companion/knowledge.ts`) is a first draft and must be
  reviewed by Omani educators and scholars before launch.

- Digital awareness ("الوعي الرقمي"): short, age-banded lessons that turn
  the device from a toy into a tool — purposeful use, safety and privacy,
  critical thinking, AI literacy, balance. Each ends in a quick check that
  awards points. Content is draft, pending Omani educator review.
- Parent screen-time limits: a parent sets the family's agreed daily minutes
  per teen (weekday/weekend); both sides see the same number. The app does
  not police the device clock — it records the agreement.
- Weekly report ("تقرير الأسبوع"): the week's points, correct answers, tasks
  and challenge entries per teen, each compared against the previous week.
- Achievement certificates ("شهاداتي"): earned from points and completed
  awareness lessons — no separate award table to forge — and printable (save
  as PDF) from a clean certificate page. Certificates of achievement from the
  platform, not an official accreditation.
- Values & identity lessons ("القيم والهوية"): a second lesson track on
  ethics, manners, Arabic and Omani identity (not religious rulings or
  creed), each tagged with a learning outcome. Draft content, pending Omani
  educator and scholar review.
- Cumulative impact ("الأثر التراكمي"): all-time points, lessons, tasks and
  challenge entries per teen, on the parent overview.
- Career pathways ("مسارات مهنية"): Vision 2040 sectors shown to teens on
  the challenges board as inspiration.

Not built yet: English writing feedback, full learning paths, the monthly
quiz, certificates, the company/admin role (so challenge rewards can be
granted), password reset.

Deliberately gated (needs human sign-off before launch): parent-managed
accounts for children under 13 and age-based content filtering — these touch
minors' data, parental consent, and content safety that the platform cannot
guarantee alone, so they must clear Omani legal and educator review first.

## Install as an app (PWA)

The app is installable to the home screen on Android and iOS and runs
full-screen like a native app — web app manifest at `app/manifest.ts`,
icons under `public/icons/`, and a minimal service worker (`public/sw.js`)
that caches only static build assets, never authenticated pages or data.
No app store needed. For the app stores, wrap the deployed site with
Capacitor later.

## Deploy

Deploy the Next.js app to any Node host (Vercel/Netlify for a quick demo
URL; a server in Oman for production and data sovereignty). Set the
environment variables from `.env.example` (Supabase URL and key, optionally
`ANTHROPIC_API_KEY` for the companion), and in the Supabase dashboard add
the redirect URL and, for a dev trial, turn off email confirmation. `output:
"standalone"` is already set for self-hosting.

## Stack

| Layer    | Choice                                                    |
| -------- | --------------------------------------------------------- |
| App      | Next.js 16 (App Router), React 19, TypeScript (strict)    |
| Styling  | Tailwind CSS 4, design tokens in `src/app/globals.css`    |
| Backend  | Supabase: Postgres, Auth, row-level security              |
| Checks   | Zod (input), Vitest + PGlite (database rules), ESLint     |
| Font     | IBM Plex Sans Arabic, self-hosted                         |

## Getting started

```bash
npm install
npm run dev                     # http://localhost:3000
```

`.env.local` points at the development project `masar-dev`, where the
migrations in `supabase/migrations` are already applied. Their file names
carry the versions recorded in that project.

Two settings in the Supabase dashboard (Authentication) before the first
sign-up:

1. **URL Configuration → Redirect URLs:** add `http://localhost:3000/**`,
   so confirmation links may return to `/auth/confirm`.
2. **Sign In / Providers → Email:** for development, turn off "Confirm
   email". The built-in mail service only delivers to the project's own
   team and is heavily rate limited. Turn it back on, with a real SMTP
   service, before any real family signs up.

For a new project of your own: copy `.env.example` to `.env.local`, then
`npx supabase link`, `npx supabase db push` and `npm run db:types`.

`NEXT_PUBLIC_*` values are compiled into the app, so set them before
`npm run build`, not only when starting the server.

## Commands

| Command             | What it does                                     |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Development server                               |
| `npm run check`     | Type check, lint, tests and production build     |
| `npm run test`      | Unit tests and database security tests           |
| `npm run db:types`  | Regenerate `database.types.ts` from the project  |

## Structure

```
supabase/migrations/   The database: tables, functions, security rules
tests/db/              Tests that run the migrations and attack the rules
src/
  app/                 Routes only: pages compose features, hold no logic
    (auth)/            Login, register, check-email
    (app)/             The signed-in app: tasks, learn, challenges, overview, family
    auth/confirm/      Landing route for confirmation emails
    onboarding/        Create or join a family
  features/            One folder per feature: auth, family, tasks, learn,
                       points, challenges
    <feature>/
      actions.ts       Server Actions (writes)
      queries.ts       Reads
      schemas.ts       Zod input schemas
      components/      The feature's UI
  components/          Shared UI (ui/) and app chrome (layout/)
  lib/
    dal/session.ts     Who is signed in, and the access checks
    supabase/          Clients, session proxy, database types
  i18n/ar.ts           Every string the interface shows
  proxy.ts             Refreshes the session, first redirect gate
```

## Rules of the codebase

1. **The database is the security boundary.** Every table has row-level
   security, and grants are explicit. Sensitive changes (family
   membership, invite codes) only happen inside database functions. The
   app has no service-role key.
2. **Every page and Server Action starts with an access check** from
   `src/lib/dal/session.ts` (`requireTeen`, `requireParent`, ...).
   Layouts and the proxy are conveniences, never the only gate.
3. **A security rule is not done until a test tries to break it.** New
   policies get a test in `tests/db/`.
4. **Features do not import from each other's internals**; shared code
   moves to `components/` or `lib/`.
5. **No raw colours or loose strings in components**: colours come from
   the tokens, text from `src/i18n/ar.ts`.
6. Arrow functions, named exports (pages excepted, Next.js requires a
   default export), `type` over `interface`, no `any`.

## Decisions worth knowing

- **One app, not a monorepo.** A second deployable (a native mobile app,
  say) is the moment to split; until then a monorepo is overhead.
- **TypeScript 6 and ESLint 9**, not the newest majors: the lint tooling
  does not support TypeScript 7 or ESLint 10 yet.
- **`output: "standalone"`** so the app runs as a plain Node server on a
  host in Oman.
- **Prayer and play are ordinary task categories.** Nothing is scored.
- **One answer per practice question, no retries.** With three options,
  retries would turn points into a guessing game.
- **Challenges record submissions but do not award the reward.** Deciding a
  winner is the company's call, and there is no company or admin role yet,
  so no client can set a submission's status and no points are written for
  a win. The `status` column and the `innovation` point source wait for a
  future judging tool. The money was always off-platform (company → parent).
- **Practice content lives in migrations** (`practice_starter_content`).
  The first batch is five sets per age band and needs a teacher's review.
- **Dates use Oman time** (`Asia/Muscat`) wherever the server runs.
