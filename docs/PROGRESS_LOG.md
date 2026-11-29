# Progress Log - Bijjam Farms & Ecoplantix

## Snapshot: 2026-11-29 (Initial State)

### Completed
- [x] Monorepo structure initialized with Bun workspaces.
- [x] Root `package.json` and `tsconfig.base.json` configured.
- [x] Docker Compose setup for local Postgres and Redis.
- [x] Prisma schema defined with `multiSchema` support (`shared`, `organic`, `ecoplantix`).
- [x] `@bijjam/db` package created with Prisma client export.

### Pending
- [ ] Initialize `@bijjam/core` with shared utilities (Redis wrapper, Zod error handling, etc.).
- [ ] Create `apps/api` Express application.
- [ ] Implement domain resolver middleware.
- [ ] Implement Auth (JWT + RBAC).
- [ ] Implement Shared module (Addresses, Memberships).
- [ ] Implement Organic module (Catalog, Cart Engine, Checkout).
- [ ] Implement Ecoplantix module (Medicine Catalog, Prescriptions, FEFO Checkout).
- [ ] Comprehensive testing suite.

---

## 2026-11-29: Initializing Foundation
- [x] Created `docs/PROGRESS_LOG.md`.
- [x] Setting up `@bijjam/core` with shared enums and constants.
- [ ] Initialize `apps/api` (Express + TypeScript).

---

## 2026-11-29: Checkpoint 1 — Foundation & DB Schema (Completed)
1. **Phase & Task Completed:** Audited existing monorepo (`docker-compose.yml`, `package.json`, `tsconfig.base.json`, `packages/db/schema.prisma`) and completed `multiSchema` (`shared`, `organic`, `ecoplantix`) Prisma schema with missing `OrganicCart`, `OrganicCartItem`, `UserMembership -> Membership` relation, `Prescription -> User` relation, and `MedicineBatch` FEFO index (`@@index([medicineId, expiryDate])`).
2. **Files Modified:**
   - `packages/db/schema.prisma`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun install` — PASSED (`Checked 124 installs across 123 packages`)
   - `bunx prisma validate --schema=packages/db/schema.prisma` — PASSED (`The schema at packages/db/schema.prisma is valid`)
   - `bun run db:generate` — PASSED (`Generated Prisma Client v5.22.0`)
4. **Next Task:** Checkpoint 2 — Express Core & Auth (`apps/api` base server, Zod env loader, `storeContext` domain resolver, JWT + RBAC middleware, Upstash Redis read-through cache wrapper with offline fallback, and centralized error handler).

---

## 2026-11-29: Checkpoint 2 — Express Core & Auth (Completed)
1. **Phase & Task Completed:** Built `apps/api` base server (`createApp` + `index.ts`), Zod env loader (`config/env.ts`), `storeContext` domain resolver (`ORGANIC` | `ECOPLANTIX`), JWT + RBAC middleware (`CUSTOMER`, `PHARMACIST`, `ADMIN`), Redis `getOrSet` read-through cache wrapper with offline fallback, and strict `AppError` + `ZodError` centralized error handler.
2. **Files Created/Modified:**
   - `apps/api/src/config/env.ts`
   - `apps/api/src/app.ts`
   - `apps/api/src/index.ts`
   - `apps/api/src/middleware/auth.ts`
   - `apps/api/src/middleware/store-context.ts`
   - `apps/api/src/middleware/error-handler.ts`
   - `packages/core/redis.ts`
   - `apps/api/src/__tests__/core.test.ts`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun test` (in `apps/api`) — PASSED (4 pass, 0 fail, 13 expect calls)
4. **Next Task:** Checkpoint 3 — Shared & Organic Modules (Auth, Addresses, Memberships, Razorpay test-mode order/webhook routes, Organic catalog, Cart engine, and atomic Organic checkout).

---

## 2026-11-29: Checkpoint 3 — Shared & Organic Modules (Completed)
1. **Phase & Task Completed:** Implemented Shared modules (Auth, Addresses, Memberships 3m/6m/12m, Razorpay test-mode order & HMAC webhook) and Organic modules (Catalog with category/concern filters + `PRE_LAUNCH` flag + Redis cache, Cart engine with ₹1499 free shipping / ₹3000 10% tier progress / 15% member discount, and atomic `$transaction` Organic checkout).
2. **Files Created/Modified:**
   - `apps/api/src/modules/shared/auth.service.ts`, `auth.routes.ts`
   - `apps/api/src/modules/shared/address.service.ts`, `address.routes.ts`
   - `apps/api/src/modules/shared/membership.service.ts`, `membership.routes.ts`
   - `apps/api/src/modules/shared/payment.service.ts`, `payment.routes.ts`
   - `apps/api/src/modules/organic/organic-catalog.service.ts`, `organic-catalog.routes.ts`
   - `apps/api/src/modules/organic/organic-cart.service.ts`, `organic-cart.routes.ts`
   - `apps/api/src/modules/organic/organic-checkout.service.ts`, `organic-checkout.routes.ts`
   - `apps/api/src/app.ts`
   - `apps/api/src/__tests__/organic.test.ts`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun test` (in `apps/api`) — PASSED (8 pass, 0 fail, 22 expect calls)
4. **Next Task:** Checkpoint 4 — Ecoplantix Module & Full Test Suite (Ecoplantix catalog, Prescription upload/pharmacist review routes, transactional FEFO `expiryDate ASC` batch-allocation checkout, and comprehensive `bun test` suite).

---

## 2026-11-29: Checkpoint 4 — Ecoplantix Module & Full Test Suite (Completed)
1. **Phase & Task Completed:** Implemented Ecoplantix catalog (`eco-catalog`), Prescription upload & `PHARMACIST`/`ADMIN` review (`prescription`), transactional FEFO (`expiryDate ASC`, non-expired only) batch-allocation checkout (`eco-checkout`), and full `bun test` suite covering cross-domain isolation, RBAC, unapproved prescriptions, FEFO allocation, and concurrent stock race conditions.
2. **Files Created/Modified:**
   - `apps/api/src/modules/ecoplantix/eco-catalog.service.ts`, `eco-catalog.routes.ts`
   - `apps/api/src/modules/ecoplantix/prescription.service.ts`, `prescription.routes.ts`
   - `apps/api/src/modules/ecoplantix/eco-checkout.service.ts`, `eco-checkout.routes.ts`
   - `apps/api/src/app.ts`
   - `apps/api/src/__tests__/ecoplantix.test.ts`
   - `apps/api/src/__tests__/core.test.ts`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun test` (in `apps/api`) — PASSED (12 pass, 0 fail, 29 expect calls across 3 files)
4. **Next Task:** Backend MVP checkpoints complete. Ready for `bun run db:push` against local Postgres/Neon and frontend/storefront integration.

---

## 2026-11-29: Database Seed & E2E API Smoke Test (Completed)
1. **Phase & Task Completed:** Pushed Prisma `multiSchema` to local Postgres (`docker compose up -d`), created idempotent `packages/db/prisma/seed.ts` (3 users, 3 membership plans, `TBIF10` coupon, 6 organic products with variants, 4 Ecoplantix medicines with expired + future FEFO batches), and ran `apps/api/scripts/smoke-test.ts` against the live Express server.
2. **Files Created/Modified:**
   - `packages/db/prisma/seed.ts`
   - `apps/api/scripts/smoke-test.ts`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun run db:push` — PASSED
   - `bun packages/db/prisma/seed.ts` — PASSED (`Seed completed`)
   - `bun apps/api/scripts/smoke-test.ts` (against live `apps/api`) — PASSED (`ALL E2E SMOKE TEST ASSERTIONS PASSED!`)
4. **Next Task:** Ready for Frontend / Storefront development.

---

## 2026-11-29: Frontend Checkpoint 1 — Design System, Multi-Domain Routing & Shell (Completed)
1. **Phase & Task Completed:** Initialized `apps/web` in the Bun workspace (Next.js 15 App Router, TypeScript strict, Tailwind CSS v4, shadcn-style UI primitives, `Fraunces` + `Plus Jakarta Sans` + `JetBrains Mono` via `next/font/google`), configured semantic CSS variables for `data-store="organic"` and `data-store="ecoplantix"`, implemented `src/middleware.ts` resolving store context via `?store=`, `Host`, or cookie, built the typed API client (`src/lib/api.ts`) forwarding `x-store-domain` and JWT auth, added domain-isolated `GET /api/organic/checkout` and `GET /api/ecoplantix/checkout` order history endpoints in `apps/api`, and implemented the Announcement Bar, Storefront Header (`Bijjam Farms ⇄ Ecoplantix` switcher, predictive search, cart badge), Shared SSO Auth modal/pages, and unified `/account` dashboard.
2. **Files Created/Modified:**
   - `apps/api/src/modules/organic/organic-checkout.service.ts`, `organic-checkout.routes.ts`
   - `apps/api/src/modules/ecoplantix/eco-checkout.service.ts`, `eco-checkout.routes.ts`
   - `apps/web/package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `components.json`
   - `apps/web/src/middleware.ts`
   - `apps/web/src/lib/store.ts`, `utils.ts`, `types.ts`, `api.ts`
   - `apps/web/src/app/globals.css`, `layout.tsx`, `page.tsx`
   - `apps/web/src/app/auth/login/page.tsx`, `auth/register/page.tsx`, `account/page.tsx`
   - `apps/web/src/components/providers/app-providers.tsx`
   - `apps/web/src/components/layout/announcement-bar.tsx`, `storefront-header.tsx`, `storefront-footer.tsx`
   - `apps/web/src/components/auth/auth-form.tsx`, `auth-modal.tsx`
   - `apps/web/src/components/ui/button.tsx`, `input.tsx`, `badge.tsx`, `card.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun install` — PASSED (`108 packages installed`)
   - `bun test` (in `apps/api`) — PASSED (12 pass, 0 fail, 29 expect calls)
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled with 0 errors, static/dynamic routes & middleware built)
4. **Next Task:** Frontend Checkpoint 2 — Bijjam Farms Organic Storefront (`app/(organic)/` Editorial Home Page, Product Detail Page `/products/[slug]`, and Gamified Slide-Over Cart Drawer).

---

## 2026-11-29: Frontend Checkpoint 2 — Bijjam Farms Organic Storefront (Completed)
1. **Phase & Task Completed:** Built the Bijjam Farms Organic Storefront in `app/(organic)/`: Editorial Home Page (`app/(organic)/page.tsx`) with seasonal farm story hero, horizontal `Shop by Concern` & `Shop by Category` URL-synced filter pills (`catalog-filters.tsx`), editorial `aspect-[4/5]` product cards (`organic-product-card.tsx`) with compact variant pills (`300g`, `500g`, `1kg`), Collective Member price callouts, and `PRE_LAUNCH` ("Notify Me") handling; Product Detail Page (`app/(organic)/products/[slug]/page.tsx` + `pdp-client.tsx`) with farm origin, lab report badge, variant selector, and reviews; and Gamified Slide-Over Cart Drawer (`organic-cart-drawer.tsx`, lazy-loaded via `next/dynamic`) featuring the `₹1,499` Free Shipping & `₹3,000` 10% OFF progress bar, `TBIF10` coupon box, 1-click Collective Membership upsell, delivery slot selector, and checkout.
2. **Files Created/Modified:**
   - `apps/web/src/app/(organic)/page.tsx` (replaced placeholder `src/app/page.tsx`)
   - `apps/web/src/app/(organic)/products/[slug]/page.tsx`
   - `apps/web/src/components/organic/organic-product-card.tsx`
   - `apps/web/src/components/organic/catalog-filters.tsx`
   - `apps/web/src/components/organic/pdp-client.tsx`
   - `apps/web/src/components/organic/organic-cart-drawer.tsx`
   - `apps/web/src/components/providers/app-providers.tsx`
   - `apps/web/src/components/layout/storefront-header.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled in 7.8s with 0 errors; `/`, `/products/[slug]`, `/account`, `/auth/login`, `/auth/register`)
4. **Next Task:** Frontend Checkpoint 3 — Ecoplantix Medicine Storefront & Admin/Pharmacist Console (`app/(ecoplantix)/`, clinical-botanical cards with `RX REQUIRED` badge, PDP with contraindications & safety info, Ecoplantix Cart with prescription upload & checkout, and role-protected `/admin` console).

---

## 2026-11-29: Frontend Checkpoint 3 — Ecoplantix Storefront & Admin/Pharmacist Console (Completed)
1. **Phase & Task Completed:** Built the Ecoplantix Medicine Storefront (`eco-home-section.tsx` with OTC/Rx filtering, clinical-botanical `aspect-square` `medicine-card.tsx` showing composition/dosage form/strength & `RX REQUIRED` badge, `/medicines/[id]` PDP with contraindications, clinical safety info, and live FEFO dispatch queue), Ecoplantix Rx Cart Drawer (`eco-cart-drawer.tsx`, lazy-loaded via `next/dynamic`) with prescription upload (`R2` key reference) & FEFO checkout, role-protected `/admin` console (`app/(ecoplantix)/admin/page.tsx`) for `PHARMACIST`/`ADMIN` prescription review, FEFO `MedicineBatch` creation, and `PRE_LAUNCH`/`IN_STOCK` toggles, plus supporting `apps/api` admin/pharmacist endpoints.
2. **Files Created/Modified:**
   - `apps/api/src/modules/ecoplantix/prescription.service.ts`, `prescription.routes.ts`
   - `apps/api/src/modules/ecoplantix/eco-catalog.service.ts`, `eco-catalog.routes.ts`
   - `apps/api/src/modules/organic/organic-catalog.service.ts`, `organic-catalog.routes.ts`
   - `apps/web/src/lib/types.ts`, `api.ts`
   - `apps/web/src/components/providers/app-providers.tsx`
   - `apps/web/src/components/layout/storefront-header.tsx`
   - `apps/web/src/app/(organic)/page.tsx`
   - `apps/web/src/components/ecoplantix/medicine-card.tsx`, `eco-home-section.tsx`, `medicine-pdp-client.tsx`, `eco-cart-drawer.tsx`
   - `apps/web/src/app/(ecoplantix)/medicines/[id]/page.tsx`
   - `apps/web/src/app/(ecoplantix)/admin/page.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun test` (in `apps/api`) — PASSED (12 pass, 0 fail, 29 expect calls)
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled in 5.1s with 0 errors across `/`, `/account`, `/admin`, `/auth/login`, `/auth/register`, `/medicines/[id]`, `/products/[slug]`)
4. **Next Task:** All Frontend Checkpoints 1–3 complete. Ready for full-stack local verification (`bun run dev`) or production deployment to Vercel & Render.

---

## 2026-11-29: Admin Order Fulfillment & Dispatch Management (Completed)
1. **Phase & Task Completed:** Added unified Admin Order Fulfillment & Dispatch Management across `ORGANIC` and `ECOPLANTIX` domains: updated Prisma schema with `OPS_MANAGER` role and order fulfillment fields (`deliverySlot`, `trackingNumber`, `courierPartner`, `dispatchNotes`), implemented `ADMIN`/`OPS_MANAGER`-protected `GET /api/admin/orders` and `PATCH /api/admin/orders/:domain/:orderId/status` (with state transition validation and Ecoplantix `APPROVED` prescription dispatch guard), built `/admin/orders` with filter tabs (`All Orders`, `Bijjam Farms`, `Ecoplantix`, `Ready to Dispatch`, `Completed`), order search, and slide-over `OrderFulfillmentDrawer`, and added `admin-orders.test.ts` integration tests.
2. **Files Created/Modified:**
   - `packages/db/schema.prisma`
   - `apps/api/src/modules/shared/admin-orders.service.ts`, `admin-orders.routes.ts`
   - `apps/api/src/app.ts`
   - `apps/api/src/__tests__/admin-orders.test.ts`
   - `apps/web/src/lib/types.ts`, `api.ts`
   - `apps/web/src/components/layout/storefront-header.tsx`
   - `apps/web/src/components/admin/order-fulfillment-drawer.tsx`
   - `apps/web/src/app/(ecoplantix)/admin/page.tsx`, `admin/orders/page.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bunx prisma validate && bunx prisma generate && bunx prisma db push` (in `packages/db`) — PASSED
   - `bun test` (in `apps/api`) — PASSED (16 pass, 0 fail, 39 expect calls across 4 files)
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled in 3.7s with 0 errors across all 9 routes including `/admin/orders`)
4. **Next Task:** Full-stack E2E smoke test (`bun run dev` across `apps/api` and `apps/web`) or production deployment to Vercel & Render.

---

## 2026-11-29: Anthropic-Editorial + Structured Commerce UI Synthesis (Completed)
1. **Phase & Task Completed:** Synthesized the 4 reference UI patterns into `apps/web` for both `data-store="organic"` (Bijjam Farms) and `data-store="ecoplantix"` (Ecoplantix): configured `Newsreader`, `Plus Jakarta Sans`, and `JetBrains Mono` fonts with warm alabaster `#F4F3EE` / `#EBE9E1` / `#141413` / `#DCDAD1` / `#D97757` semantic CSS variables, refactored `announcement-bar.tsx` (3-column promo strip), `header.tsx` (hairline pill nav, centered uppercase wordmark, store switcher, pill search/account/cart), and `mega-menu.tsx` (elevated dropdown with minimalist SVG icons & `Shop All` pill), and refactored both Organic & Ecoplantix homepages and `rounded-2xl` product cards with mixed-typography editorial leads, asymmetric split hero (left spotlight + 3 right highlight cards), 4-column hairline trust strip, 8-column visual category tile grid, and `h-11` / `h-10` pill CTAs.
2. **Files Created/Modified:**
   - `apps/web/src/app/layout.tsx`, `globals.css`
   - `apps/web/src/components/layout/announcement-bar.tsx`, `header.tsx`, `mega-menu.tsx`, `storefront-header.tsx`
   - `apps/web/src/app/(organic)/page.tsx`
   - `apps/web/src/components/organic/organic-product-card.tsx`
   - `apps/web/src/components/ecoplantix/eco-home-section.tsx`, `medicine-card.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled in 9.2s with 0 errors across all 9 routes)
4. **Next Task:** Full-stack local verification (`bun run dev` across `apps/api` and `apps/web`) or production deployment to Vercel & Render.

---

## 2026-11-29: Above-the-Fold Hero & Visual Product Spotlight Refactor (Completed)
1. **Phase & Task Completed:** Refactored the above-the-fold Hero across both `organic` (`app/(organic)/page.tsx`) and `ecoplantix` (`eco-home-section.tsx`) storefronts: removed the top editorial paragraph above the hero container (moving it to a dedicated mid-page "Our Sourcing & Soil" / "Clinical Quality & FEFO" section), implemented a single `min-h-[480px]` 6+6 split Hero with pill eyebrow, 8–10 word mixed-font headline, concise 2-line subtext, side-by-side `h-11` pill CTAs (`Explore Pantry ->` + `Shop by Health Goal` / `Browse Formulary ->` + `Pharmacist Console`), and inline trust micro-strip, and built `HeroSpotlightCard` (`hero-spotlight-card.tsx`) with bespoke generated editorial hero photography (`organic-hero.jpg` & `ecoplantix-hero.jpg`), floating batch/purity glass badge, and quick-add spotlight card. Also restored the continuous `@keyframes marquee` rolling announcement bar and updated `header.tsx` + `mega-menu.tsx` to a compact `h-8` pill navbar with anchored 2-column popover dropdown.
2. **Files Created/Modified:**
   - `apps/web/public/images/organic-hero.jpg`, `ecoplantix-hero.jpg`
   - `apps/web/src/components/layout/hero-spotlight-card.tsx`, `announcement-bar.tsx`, `header.tsx`, `mega-menu.tsx`
   - `apps/web/src/app/globals.css`
   - `apps/web/src/app/(organic)/page.tsx`
   - `apps/web/src/components/ecoplantix/eco-home-section.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled in 3.8s with 0 errors across all 9 routes)
4. **Next Task:** Full-stack local verification (`bun run dev` across `apps/api` and `apps/web`) or production deployment to Vercel & Render.

---

## 2026-11-29: E-Commerce Collection, Concern & Storefront Routing Hierarchy (Completed)
1. **Phase & Task Completed:** Implemented a clean e-commerce URL routing hierarchy across both `organic` and `ecoplantix` storefronts: trimmed Homepages to featured products (6 Organic / 4 Ecoplantix) with `View All -> /collections` and category tiles linking directly to `/collections/[categorySlug]`; created `/collections` (with sticky `CollectionsFilterBar` supporting `?category=`, `?concern=`, `?status=IN_STOCK|PRE_LAUNCH`, `?sort=`, `?q=`, and active filter reset chips), `/collections/[category]`, `/concerns/[concern]`, `/collective` (Bijjam Collective membership plans), and `/prescriptions` (Ecoplantix Rx upload & review status); added `Home / Category / Product` breadcrumbs to `/products/[slug]` and `/medicines/[id]`; and wired `header.tsx` + `mega-menu.tsx` with `usePathname()` active pill highlights and `/collections?q=` search redirects.
2. **Files Created/Modified:**
   - `apps/web/src/lib/catalog.ts`
   - `apps/web/src/components/collections/collections-filter-bar.tsx`
   - `apps/web/src/app/(organic)/collections/page.tsx`, `collections/[category]/page.tsx`, `concerns/[concern]/page.tsx`, `collective/page.tsx`, `page.tsx`
   - `apps/web/src/app/(ecoplantix)/prescriptions/page.tsx`
   - `apps/web/src/components/ecoplantix/eco-home-section.tsx`, `medicine-pdp-client.tsx`
   - `apps/web/src/components/organic/pdp-client.tsx`
   - `apps/web/src/components/layout/header.tsx`, `mega-menu.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled in 5.6s with 0 errors across all 14 routes)
4. **Next Task:** Full-stack local verification (`bun run dev` across `apps/api` and `apps/web`) or production deployment to Vercel & Render.

---

## 2026-11-29: Ecoplantix Rx User Flow, Pharmacy Gating & Admin Review Table (Completed)
1. **Phase & Task Completed:** Overhauled both customer and pharmacist/admin prescription workflows: added `GET /api/ecoplantix/prescriptions/my` alias and `reviewNotes`/`rejectionReason` response fields in `apps/api`; added global `showToast` notifications in `app-providers.tsx`; refactored `eco-cart-drawer.tsx` to remove the raw Rx dropdown and auto-upload, replacing it with File Dropzone + local preview + explicit "Submit Prescription for Pharmacist Review" button, 5s polling + window-focus revalidation, clear `PENDING_REVIEW`/`REJECTED`/`APPROVED` status cards, and strict checkout gating ("Awaiting Pharmacist Approval" until `APPROVED`); and built `PrescriptionReviewTable` (`prescription-review-table.tsx`) in `/admin` with filter tabs (`All`, `Pending Review`, `Approved`, `Rejected`), Document Lightbox ("View Rx"), Rejection Reason modal, and Post-Approval/Rejection "Edit" modal.
2. **Files Created/Modified:**
   - `apps/api/src/modules/ecoplantix/prescription.service.ts`, `prescription.routes.ts`
   - `apps/web/src/lib/types.ts`, `api.ts`
   - `apps/web/src/components/providers/app-providers.tsx`
   - `apps/web/src/components/ecoplantix/eco-cart-drawer.tsx`
   - `apps/web/src/components/admin/prescription-review-table.tsx`
   - `apps/web/src/app/(ecoplantix)/admin/page.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bun test` (in `apps/api`) — PASSED (16 pass, 0 fail, 39 expect calls across 4 files)
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled in 6.9s with 0 errors across all 14 routes)
4. **Next Task:** Full-stack local verification (`bun run dev` across `apps/api` and `apps/web`) or production deployment to Vercel & Render.

---

## 2026-11-30: Dedicated `/orders`, Favorites Wishlist & Header Account Dropdown (Completed)
1. **Phase & Task Completed:** Added `shared.Favorite` Prisma model (`@@unique([userId, domain, itemId])`) and `/api/favorites` (`GET /`, `POST /toggle`, `DELETE /:itemId`) endpoints in `apps/api`; created dedicated `/orders` (`app/orders/page.tsx`) with domain/status filter tabs, 4-step visual order tracking bar, delivery slot / FEFO batch details, and 1-click "Reorder Items"; focused `/account` on Profile, Saved Addresses, Collective Membership, and quick links (plus `/account/prescriptions`); wired optimistic Favorites (`#D97757` heart + toast) across all Organic & Ecoplantix product cards and PDPs and built `/favorites` with 1-click "Move to Cart"; and refactored `header.tsx` utility cluster (`Store Switcher -> Search -> Favorites -> Account Dropdown -> Cart`) with a clean shadcn-style `Murali ▾` dropdown menu.
2. **Files Created/Modified:**
   - `packages/db/schema.prisma`
   - `apps/api/src/modules/shared/favorite.service.ts`, `favorite.routes.ts`
   - `apps/api/src/app.ts`
   - `apps/web/src/lib/types.ts`, `api.ts`
   - `apps/web/src/components/providers/app-providers.tsx`
   - `apps/web/src/components/layout/header.tsx`
   - `apps/web/src/components/organic/organic-product-card.tsx`, `pdp-client.tsx`
   - `apps/web/src/components/ecoplantix/medicine-card.tsx`, `medicine-pdp-client.tsx`
   - `apps/web/src/app/orders/page.tsx`, `favorites/page.tsx`, `account/page.tsx`, `account/prescriptions/page.tsx`
   - `docs/PROGRESS_LOG.md`
3. **Verification Commands:**
   - `bunx prisma validate && bunx prisma generate && bunx prisma db push` (in `packages/db`) — PASSED
   - `bun test` (in `apps/api`) — PASSED (16 pass, 0 fail, 39 expect calls across 4 files)
   - `bun run build` (in `apps/web`) — PASSED (`next build` compiled in 10.2s with 0 errors across all 17 routes)
4. **Next Task:** Full-stack local verification (`bun run dev` across `apps/api` and `apps/web`) or production deployment to Vercel & Render.
