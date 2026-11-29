# Project: Bijjam Farms (Organic Foods) & Ecoplantix (Medicines) — Unified Commerce Platform

## 1. Architecture & Runtime
- **Package Manager & Runtime:** Bun (`bun install`, `bun --watch`, `bun test`) using native Bun Workspaces (`apps/*`, `packages/*`).
- **Deployment Compatibility:** Keep all Express and Prisma code 100% Node.js-compatible (avoid `Bun.serve()` or Bun-only APIs) so Render and Vercel free tiers can build and run standard compiled JS effortlessly.
- **Database:** Single PostgreSQL database (Neon) with Prisma `multiSchema` (`shared`, `organic`, `ecoplantix`).
- **Strict Isolation Rule:** Never mix `organic` and `ecoplantix` tables or services. Both domains share `shared.User`, `shared.Address`, `shared.Membership`, and `shared.Payment` via SSO.
- **Domain Resolution:** Every API request carries `x-store-domain: ORGANIC | ECOPLANTIX` (resolved via `Host` header or explicit header in dev/tests).

## 2. Zero-Cost MVP Constraints (CRITICAL)
- **NO BullMQ or paid background workers** in MVP. Keep all workflows synchronous inside Prisma transactions or lightweight async promises.
- **Redis (Upstash Free Tier):** Use strictly for read-through caching (catalog, product details) and rate-limiting. Never run polling loops against Redis.
- **Pre-Launch Support:** Products must support `stockStatus: IN_STOCK | PRE_LAUNCH | OUT_OF_STOCK` so the site can go live while manufacturing is finalized.

## 3. Domain-Specific Rules
### Organic Domain (`bijjamfarms` — Inspired by Two Brothers Organic Farms)
- Supports pack-size variants (`300g`, `500g`, `1kg`), farm traceability metadata, lab report URLs, and **Shop by Concern** tags (`Low GI`, `Digestive`, `Immunity`).
- **Cart Gamification:** Calculate real-time progress toward Free Shipping (`₹1499`) and Tier Discount (`₹3000` -> 10% off).
- **Membership Plans:** 3m (`₹149`), 6m (`₹249`), 12m (`₹499`) giving automatic 15% member pricing on Organic items.

### Ecoplantix Domain (`ecoplantix` — Ayurvedic & Clinical Medicines)
- Requires `MedicineBatch` tracking with **FEFO (First-Expired, First-Out)** stock deduction (`expiryDate ASC`). Never allocate expired batches.
- Requires `Prescription` upload (Cloudflare R2 key) & `PHARMACIST` approval status (`PENDING_REVIEW`, `APPROVED`, `REJECTED`) when `requiresPrescription === true`.
- Every order line must record exact `EcoplantixOrderBatch` allocations for recall auditability.

## 4. Code Quality & Testing Standards
- **Language:** Strict TypeScript (`strict: true`, no `any`).
- **Backend Layers:** `routes -> controllers -> services -> prisma` with Zod schema validation on all inputs.
- **Money:** Always store currency in integer **paise** (`Int`, e.g., `₹595` = `59500`). Never use floats.
- **Testing:** Every backend module must include `bun test` integration tests covering happy paths, concurrency/stock race conditions, expired batches, invalid coupons, and cross-domain isolation.
- ## 5. Session Handover & Progress Logging (MANDATORY)
- **Progress Log File:** Maintain `docs/PROGRESS_LOG.md` as the single source of truth for completed work.
- **At Session Start:** Always inspect the existing directory tree (`apps/`, `packages/`, `docker-compose.yml`) and read `docs/PROGRESS_LOG.md` before writing code so you never overwrite or duplicate work done by a previous session.
- **After Every Completed Step/Phase:** Append an entry to `docs/PROGRESS_LOG.md` listing:
  1. Phase & Task completed
  2. Exact files created or modified
  3. Verification commands run (`bun install`, `bunx prisma validate`, `bun test`, etc.) and their status
  4. The exact next task to pick up