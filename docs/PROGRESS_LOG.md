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
