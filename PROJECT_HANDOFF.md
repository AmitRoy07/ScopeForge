# ScopeForge Project Handoff

Last updated: 2026-07-10

This document is for any AI agent or developer continuing ScopeForge. It summarizes what exists, what is incomplete, how to run the app, and the important decisions made so far.

## Product Goal

ScopeForge is a project scoping and estimation SaaS for agencies. The planned v1 lets agencies choose a project template, select features/add-ons, calculate hours and cost, generate Basic/Standard/Premium pricing tiers, save projects, export branded PDFs, manage subscriptions, and invite teammates.

Original v1 templates:

- Shopify
- WordPress
- React + Strapi

## Current Stack

- Next.js 15 App Router
- React 19
- TypeScript strict mode
- Tailwind CSS v4
- shadcn/ui generated components
- Auth.js / NextAuth v5 beta
- Prisma 6
- MySQL
- Zod
- bcryptjs
- Resend dependency installed, but real email sending is only wired if `RESEND_API_KEY` exists
- Zustand installed, not used yet

## Important Local Environment

The app currently uses MySQL, not PostgreSQL.

`.env.local` is git-ignored and should contain:

```env
DATABASE_URL="mysql://root:password@localhost:3306/scopeforge"
AUTH_SECRET="local-dev-secret"
AUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST=true
NEXTAUTH_SECRET="local-dev-secret"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Update `DATABASE_URL` with the real local MySQL credentials.

Prisma CLI does not automatically read `.env.local`; it reads `.env`. Existing commands have worked by manually loading `DATABASE_URL` in PowerShell, or by creating a local `.env` with the same database URL.

## Runbook

Install:

```powershell
npm.cmd install
```

Generate Prisma Client:

```powershell
npm.cmd run prisma:generate
```

Apply migrations:

```powershell
npm.cmd run prisma:migrate
```

If Prisma cannot find `DATABASE_URL`, either create `.env` locally or run with the env var loaded from `.env.local`.

Seed demo user:

```powershell
npm.cmd run db:seed
```

Start dev server:

```powershell
npm.cmd run dev
```

Useful verification:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

## Demo Login

The demo user is created by `prisma/seed.ts`.

```txt
Email: demo@scopeforge.test
Password: DemoPass123!
```

The login page currently pre-fills these credentials.

## Completed Work

### App Scaffold

Completed:

- Next.js 15 app created under `scopeforge/`
- TypeScript strict mode enabled
- Tailwind CSS v4 configured
- shadcn/ui initialized
- Manrope and JetBrains Mono configured through `next/font`
- Landing page redesigned
- Auth pages redesigned
- Dashboard shell redesigned
- Dashboard CTA now links to implemented workspace settings instead of the not-yet-built projects page
- Dashboard cards are clickable and route to real destinations

Key files:

- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/app/page.tsx`
- `src/app/(auth)/layout.tsx`
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/signup/page.tsx`
- `src/app/(auth)/verify-email/page.tsx`
- `src/app/(app)/layout.tsx`
- `src/app/(app)/dashboard/page.tsx`
- `src/app/(app)/settings/workspace/page.tsx`
- `src/app/(app)/settings/billing/page.tsx`
- `src/app/(app)/settings/team/page.tsx`
- `src/app/(app)/settings/templates/page.tsx`
- `src/app/(app)/projects/page.tsx`
- `src/app/(app)/projects/new/page.tsx`

### UI Components

Completed:

- shadcn-style UI primitives exist in `src/components/ui`
- `Button` was changed to a native `<button>`
- `Input` was changed to a native `<input>`

Reason: Base UI primitives caused unstable runtime/dev-server errors inside Server Action forms, including `[object Event]` and `Cannot read properties of undefined (reading 'call')`.

Key files:

- `src/components/ui/button.tsx`
- `src/components/ui/input.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/alert.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/label.tsx`
- `src/components/ui/separator.tsx`
- `src/components/shared/brand-mark.tsx`

### Database

Completed:

- Prisma configured for MySQL
- Initial MySQL migration exists
- Core schema models exist:
  - User
  - Account
  - Session
  - VerificationToken
  - EmailVerificationToken
  - Workspace
  - WorkspaceMember
  - Template
  - Category
  - Feature
  - Project
- Enums exist:
  - Plan
  - Role
  - Complexity
  - Tier
  - ProjectStatus
- Demo seed creates a verified user and workspace

Key files:

- `prisma/schema.prisma`
- `prisma/migrations/20260709000000_init/migration.sql`
- `prisma/seed.ts`

Important: The app was originally PostgreSQL, then converted to MySQL. Do not reintroduce PostgreSQL unless explicitly requested.

### Auth

Completed:

- Auth.js v5 route exists
- Credentials login exists
- Optional Google provider is configured only if env vars exist
- Signup action creates user plus owner workspace
- Email verification token flow exists
- If `RESEND_API_KEY` is absent, signup redirects to verify page with token prefilled for local dev
- Middleware protects app routes
- Logout action exists
- Auth.js session includes `session.user.id`
- Login action now pre-validates user/password to give clearer errors

Key files:

- `src/auth.ts`
- `src/app/api/auth/[...nextauth]/route.ts`
- `src/server/actions/auth.actions.ts`
- `src/lib/validators/auth.schema.ts`
- `src/types/next-auth.d.ts`
- `middleware.ts`

Important auth detail: both the Server Action and the Auth.js `authorize()` callback pick only expected fields before strict Zod validation. This is necessary because Next Server Actions and Auth.js can add extra framework fields.

### Workspace Settings

Completed:

- `/settings/workspace` page exists
- Owners/admins can edit workspace name, brand color, hourly rate, and logo URL placeholder
- Members can view settings in read-only mode
- Workspace slug is visible but read-only
- Brand color has paired native color input and hex text input
- Hourly rate is validated as a string at the form boundary and written to Prisma Decimal as a numeric string
- Empty logo URL persists as `null`
- Server Action verifies session and workspace membership before writing
- Zod `.strict()` validation is used for workspace settings

Key files:

- `src/app/(app)/settings/workspace/page.tsx`
- `src/components/settings/WorkspaceSettingsForm.tsx`
- `src/components/settings/ColorPickerField.tsx`
- `src/server/actions/workspace.actions.ts`
- `src/lib/validators/workspace.schema.ts`
- `src/lib/form-utils.ts`
- `src/lib/workspace.ts`

### Dashboard Destinations

Completed:

- Workspace card links to `/settings/workspace`
- Plan card links to `/settings/billing`
- Projects card links to `/projects`
- Projects count is queried from the database for the current workspace
- Add template data card links to `/settings/templates`
- Create estimates card links to `/projects/new`
- Invite teammates card links to `/settings/team`
- Billing, team, templates, projects, and new-project pages exist as functional placeholders or read-only views

Key files:

- `src/app/(app)/dashboard/page.tsx`
- `src/app/(app)/projects/page.tsx`
- `src/app/(app)/projects/new/page.tsx`
- `src/app/(app)/settings/billing/page.tsx`
- `src/app/(app)/settings/team/page.tsx`
- `src/app/(app)/settings/templates/page.tsx`

### Estimate Engine

Completed:

- Pure estimate engine exists
- No Prisma, Next.js, React, Server Actions, or DB dependencies
- Complexity multipliers implemented:
  - SIMPLE = 1
  - STANDARD = 1.25
  - COMPLEX = 1.5
- Tier grouping implemented by `tierMin`
- Vitest configured
- Unit tests cover empty selection, single feature, multipliers, all features, and tier-boundary behavior

Key files:

- `src/lib/estimate-engine.ts`
- `tests/unit/estimate-engine.test.ts`
- `vitest.config.ts`

## Partially Complete

### Phase 1: Scaffold, Database, and Auth

Mostly complete.

Completed:

- Scaffold
- strict TypeScript
- Tailwind
- shadcn/ui
- Prisma schema
- MySQL migration
- Auth.js
- credentials login
- optional Google provider
- local email verification flow
- protected routes
- demo seed

Still needs production-grade completion:

- Real Resend sender/domain setup
- Real Google OAuth credentials tested
- More robust auth error UX, ideally using typed state instead of query string messages
- Automated e2e test for signup, verify, login, dashboard

### Phase 2: Workspace and Seed Data

Workspace settings are implemented. Template seed data is still pending.

Completed:

- Workspace auto-created on signup
- Workspace owner role assigned
- Demo workspace created by seed
- Workspace settings page
- Workspace name editing
- Brand color setting UI
- Hourly rate setting UI
- Logo URL placeholder

Not completed:

- Real logo file upload
- Real Shopify/WordPress/React+Strapi seed data
- Template/category/feature seed matrix

The user has not provided the Excel-derived CSV/JSON template data yet. Ask for it before implementing final seed data.

## Not Started

### Phase 3: Estimate Engine

Complete at the pure module/unit-test level.

Still needed later:

- Wire the engine into the project builder UI
- Compare engine output with the user-provided Excel workbook logic once template data is available

### Phase 4: Project Builder

Not started.

Needed:

- Template picker
- Project creation flow
- Feature matrix grouped by category
- Feature checkbox/toggle selection
- Sticky live cost sidebar
- Tier summary cards
- Server Actions for create/update
- Zod project validation
- Free plan limit of 3 saved estimates

### Phase 5: Project Management

Not started.

Needed:

- Projects listing page
- Project cards
- Search/filter
- Status badges
- Edit
- Duplicate
- Archive/delete
- Empty state

### Phase 6: PDF Export

Not started.

Needed:

- `@react-pdf/renderer`
- `ProposalDocument.tsx`
- `/api/projects/[id]/pdf`
- Server-side PDF stream
- Branding, client/project details, tier breakdown, notes

### Phase 7: Stripe Billing

Not started.

Needed:

- Stripe SDK
- Checkout route
- Customer Portal route
- Webhook route
- Subscription event handling
- `Workspace.plan` updates
- Price IDs from env vars only
- Plan gating helpers

### Phase 8: Team Seats

Not started.

Needed:

- Team settings page
- Invite flow
- Invite email through Resend
- Accept invite
- WorkspaceMember creation
- Role-based permissions

### Phase 9: Marketing and Pricing

Only the root landing page exists.

Not completed:

- Pricing page
- Stripe-connected pricing CTAs
- Final marketing copy

### Phase 10: Testing, Polish, Deployment

Not started.

Needed:

- Vitest
- Playwright
- Full e2e flow
- Loading/error/empty states everywhere
- Deployment setup
- Production env docs
- Basic analytics

## Known Issues and Lessons Learned

### Prisma CLI and `.env.local`

Next reads `.env.local`; Prisma CLI usually does not. If `prisma migrate dev` says `DATABASE_URL` is missing, create `.env` or load the variable manually.

### Prisma DLL Lock on Windows

On Windows, `prisma generate` can fail with:

```txt
EPERM: operation not permitted, rename query_engine-windows.dll.node.tmp...
```

Cause: Next dev server is holding Prisma Client DLL.

Fix:

```powershell
# Stop the dev server first, or kill the ScopeForge Next process on port 3000.
npm.cmd run prisma:generate
```

### Stale `.next` Cache

There have been recurring Next dev cache issues:

- missing chunk files such as `331.js`
- `Cannot read properties of undefined (reading '/_app')`
- `Cannot read properties of undefined (reading 'call')`
- routes returning 404 even though files exist

Fix:

```powershell
# Stop dev server first
Remove-Item -Recurse -Force .next
npm.cmd run dev
```

Let the first route compile fully before refreshing multiple tabs.

### Server Action FormData

Next Server Actions add hidden fields to `FormData`. Because this project uses strict Zod schemas, do not validate `Object.fromEntries(formData.entries())` directly. Pick only the fields expected by the schema.

Existing helper:

```ts
formDataToObject(formData, ["email", "password"])
```

### Base UI Form Primitives

The generated shadcn variant used Base UI for `Button` and `Input`. These caused runtime instability in the auth Server Action forms. They were replaced with native HTML elements while keeping class variants.

## Security and Validation Rules To Keep

- No `any`
- All mutation inputs must use Zod
- Use `.strict()` for Zod object schemas
- Do not trust client input
- Check workspace membership before workspace reads/writes
- Check role permissions before admin actions
- Check plan gates before gated actions
- Never expose database errors directly to users
- Never hardcode Stripe price IDs
- Keep estimate engine pure and fully tested

## Recommended Next Step

Do not jump to later phases. Continue with Phase 2 only after confirming login works locally with the demo user.

Recommended immediate sequence:

1. Confirm demo login works:

```txt
demo@scopeforge.test
DemoPass123!
```

2. Manually verify workspace settings:
   - `/settings/workspace`
   - brand color saves and persists
   - hourly rate rejects invalid values
   - clearing logo URL stores `null`

3. Ask user for Excel-derived template seed data before final template seeding.

4. Start template import/read-only matrix work once seed data is available, then wire the project builder.

## File Map

High-signal current files:

- `prisma/schema.prisma`
- `prisma/seed.ts`
- `prisma/migrations/20260709000000_init/migration.sql`
- `src/auth.ts`
- `src/server/actions/auth.actions.ts`
- `src/lib/db.ts`
- `src/lib/email.ts`
- `src/lib/workspace.ts`
- `src/lib/validators/auth.schema.ts`
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/signup/page.tsx`
- `src/app/(auth)/verify-email/page.tsx`
- `src/app/(app)/layout.tsx`
- `src/app/(app)/dashboard/page.tsx`
- `src/app/(app)/settings/workspace/page.tsx`
- `src/app/(app)/settings/billing/page.tsx`
- `src/app/(app)/settings/team/page.tsx`
- `src/app/(app)/settings/templates/page.tsx`
- `src/app/(app)/projects/page.tsx`
- `src/app/(app)/projects/new/page.tsx`
- `src/components/settings/WorkspaceSettingsForm.tsx`
- `src/components/settings/ColorPickerField.tsx`
- `src/server/actions/workspace.actions.ts`
- `src/lib/validators/workspace.schema.ts`
- `src/lib/form-utils.ts`
- `src/lib/estimate-engine.ts`
- `tests/unit/estimate-engine.test.ts`
- `vitest.config.ts`
- `src/components/ui/button.tsx`
- `src/components/ui/input.tsx`
- `middleware.ts`

## Current Verification Status

Recent checks have passed:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run test
```

MySQL migration and demo seed have also been run successfully in the local environment during development.
