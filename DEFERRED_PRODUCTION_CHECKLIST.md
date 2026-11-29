# Deferred Production & Post-Manufacturing Checklist

Complete these items once product manufacturing, packaging, and regulatory licenses are finalized:

## 1. Infrastructure Upgrades (When Traffic & Orders Scale)
- [ ] **BullMQ + Dedicated Redis:** Re-introduce BullMQ queues for asynchronous PDF invoice generation, email/WhatsApp order notifications, and daily medicine expiry alerts.
- [ ] **Always-On Backend:** Upgrade Render API from Free Tier to Starter ($7/mo) or AWS ECS/EC2 to eliminate 15-minute cold starts.
- [ ] **Database Backups:** Enable automated point-in-time recovery (PITR) on Neon PostgreSQL.

## 2. Legal, Compliance & Licensing
- [ ] **Bijjam Farms (Organic):** Add FSSAI License number, NPOP / India Organic certificate IDs, and batch lab test PDFs to `OrganicProduct` records.
- [ ] **Ecoplantix (Medicines):** Add Drug License / AYUSH manufacturing license numbers to storefront footer and verify `PHARMACIST` role onboarding workflow for Schedule H / Rx medicines.
- [ ] **Payment Gateway Live Keys:** Switch Razorpay from Test Mode to Live Mode keys and configure production webhook secrets.

## 3. Inventory Flip (Pre-Launch -> Live)
- [ ] Bulk update `OrganicProduct` and `Medicine` records from `PRE_LAUNCH` to `IN_STOCK` and seed initial `MedicineBatch` expiry dates via Admin API.