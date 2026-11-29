# Skill: Editorial Commerce UI & Performance Standards

## 1. Visual Craft & Layout Proportions
- **Aesthetic Direction:** Modern organic editorial luxury (inspired by Daylesford, Aesop, and Two Brothers Organic Farms) — warm alabaster surfaces (`#FAF8F5`), generous whitespace (`py-16` / `py-24` section rhythm), hairline `1px` borders, and tactile `rounded-xl` (`12px`) cards. Never use generic bootstrap-style gray boxes or heavy drop shadows.
- **Store Theming:** Drive all colors through semantic CSS variables (`bg-canvas`, `bg-surface`, `text-ink`, `bg-brand`, `text-accent`) switched via `data-store="organic" | "ecoplantix"` on `<html>`.
- **Card Anatomy (Consistent Height & Alignment):**
  - Fixed `aspect-[4/5]` (Organic) or `aspect-square` (Ecoplantix) image container with subtle hover scale (`transition-transform duration-500 ease-out group-hover:scale-105`).
  - Top-left floating badge (`PRE-LAUNCH`, `BESTSELLER`, or `RX REQUIRED`); top-right wishlist button (`40x40px` touch target).
  - Compact pill-based pack-size selector (`300g`, `500g`, `1kg`) that dynamically updates price, MRP strikethrough, and Collective Member price without page reload.
  - Full-width `44px` tall primary button (`Add to Cart` or `Notify Me` for `PRE_LAUNCH`).

## 2. Conversion UX Components
- **Multi-Tier Announcement Bar:** Sleek `36px` top bar rotating free-shipping (`₹1,499`), `TBIF10` (`₹3,000`), and Collective Membership perks.
- **Gamified Slide-Over Cart Drawer:**
  - Dual-milestone visual progress bar (`₹0 -> ₹1,499 Free Shipping -> ₹3,000 10% OFF`) showing exact rupee delta remaining.
  - Inline 1-click Collective Membership upsell card (`6 Months ₹249` / `12 Months ₹499`) showing instant savings on current cart items.
- **Shop by Concern & Category:** Horizontal scrollable tactile pills (`Low GI`, `Digestive Health`, `Immunity`, `A2 Ghee`, `Stoneground Atta`) with instant URL query-param filtering (`?concern=...&category=...`).

## 3. Performance & Next.js Best Practices
- **Server-First:** Default to Next.js App Router Server Components for all catalog, home, and PDP routes. Isolate `'use client'` to leaf interactive components.
- **Zero Layout Shift:** Always specify explicit dimensions/aspect ratios on images and skeleton loaders matching exact card heights.
- **Dynamic Imports:** Lazy-load modals, drawers, and prescription upload dropzones with `next/dynamic`.
- **Fonts:** Load `Fraunces`, `Plus Jakarta Sans`, and `JetBrains Mono` via `next/font/google` with `display: 'swap'`.


# Skill: Anthropic-Editorial + Structured Commerce UI Specification

## 1. Typography & Color System
- **Fonts (`next/font/google`):**
  - `--font-sans`: `Plus Jakarta Sans` (weights 500, 600, 700) — used for bold hero lead-ins, navbar pills, prices, and buttons.
  - `--font-serif`: `Newsreader` (weights 400, 500, italic) — used for editorial sub-statements, farm origin stories, and section subtitles (matching Anthropic's mixed bold-sans + editorial-serif headline rhythm).
  - `--font-mono`: `JetBrains Mono` — used for SKUs, batch expiry dates, coupon codes (`TBIF10`), and dosage strengths.
- **Color Palette:** Warm alabaster canvas (`#F4F3EE`), oat surface cards (`#EBE9E1`), charcoal ink (`#141413`), hairline `1px` borders (`#DCDAD1`), Deep Moss (`#1B4332`) for Bijjam Farms, Botanical Teal (`#0F4C5C`) for Ecoplantix, and Terracotta (`#D97757`) for highlights.

## 2. Navigation & Header Architecture (Combining Images 2, 3, 4 & 5)
- **Top Announcement Strip (`h-9`):** 3-column concise bar (`Free Shipping above ₹1499` | `Collective Membership Live` | `10% OFF above ₹3000 • Code: TBIF10`).
- **Main Header (`h-18`, sticky, `bg-[var(--bg-canvas)]/90 backdrop-blur-md border-b border-[var(--border-hairline)]`):**
  - **Left:** Pill-bordered nav items (`rounded-full border border-[var(--border-hairline)] px-4 py-1.5 text-sm font-medium`) for `Shop All`, `Categories ▾`, `By Concern ▾`, and `Collective` (or `Formulations ▾` & `Rx Upload` on Ecoplantix).
  - **Center:** Crisp uppercase brand wordmark (`BIJJAM FARMS` / `ECOPLANTIX`) with subtle store-switcher pill right beside it.
  - **Right:** Pill-shaped `Search` trigger (`⌘K`), `Account` pill button, and solid charcoal/brand `Cart (2)` pill button.
- **Visual Mega-Menu Dropdown (Image 4):** Clicking `Categories ▾` or `By Concern ▾` opens a clean full-width panel on `bg-[var(--bg-elevated)]` with `1px` hairline border, displaying custom minimalist SVG category icons in an organized horizontal row + centered `Shop All ->` pill button.

## 3. Page Layout & Component Proportions (Combining Images 1, 2 & 5)
- **Editorial Hero + Quick-Access Split (Image 1 + Image 5):**
  - Left 7 columns: Mixed typography headline (bold `Plus Jakarta Sans` lead sentence + `Newsreader` serif continuation), `h-11` (`44px`) pill primary button with trailing arrow circle (`Explore Harvest ->`), and secondary outline pill button.
  - Right 5 columns: 3 stacked horizontal feature/offer cards (`bg-[var(--bg-surface)] rounded-2xl p-4`) highlighting *Collective Membership (15% Off)*, *Freshly Harvested Batch*, and *Ecoplantix Wellness*.
- **4-Column Trust Bar:** Hairline-bordered strip (`Lab-Tested Purity`, `Direct Farm Traceability`, `Free Cold-Chain Delivery ₹1499+`, `Pharmacist Verified Rx`).
- **8-Column "Shop by Category" Grid (Image 1):** Clean square/squircle visual category tiles (`rounded-2xl bg-[var(--bg-surface)] p-4`) with centered product cut-out/icon and crisp 1-line label below.
- **Product Cards (`rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3`):**
  - Uniform `aspect-[4/5]` image frame (`rounded-xl bg-[var(--bg-surface)]`), top-left pill badge (`PRE-LAUNCH` / `BESTSELLER` / `RX`), top-right `36px` circular wishlist icon.
  - Clean 2-line title, rating row, compact pill variant switcher (`300g`, `500g`, `1kg`), integer rupee price + Collective member price, and full-width `h-10` (`40px`) `rounded-full` primary CTA button.

## 4. Performance Rules
- Server Components for all catalog, category, and PDP routes (`revalidate: 300`).
- Zero layout shift (`CLS = 0`) using fixed aspect ratios and matching skeleton grids.
- Lazy-load Mega-Menu panels, Slide-Over Cart Drawer, and Search Modal via `next/dynamic`.