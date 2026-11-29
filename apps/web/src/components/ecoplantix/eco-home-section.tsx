import React from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ClipboardCheck,
  FileText,
  FlaskConical,
  HeartPulse,
  Pill,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { Medicine } from '@/lib/types';
import { MedicineCard } from '@/components/ecoplantix/medicine-card';
import { HeroSpotlightCard } from '@/components/layout/hero-spotlight-card';

const ECO_CATEGORY_TILES = [
  { label: 'OTC Botanicals', href: '/collections/otc-botanicals', icon: Pill },
  { label: 'Rx Formulations', href: '/collections/rx-formulations', icon: ShieldAlert },
  { label: 'Stress & Vitality', href: '/concerns/stress-vitality', icon: Activity },
  { label: 'Digestive Care', href: '/concerns/digestive-care', icon: HeartPulse },
  { label: 'Liver Support', href: '/concerns/liver-support', icon: FlaskConical },
  { label: 'Joint Relief', href: '/concerns/joint-relief', icon: ShieldCheck },
  { label: 'Upload Rx', href: '/prescriptions', icon: ClipboardCheck },
  { label: 'All Formulary', href: '/collections', icon: FileText },
];

export async function EcoHomeSection() {
  let medicines: Medicine[] = [];
  try {
    const res = await api.ecoplantix.listMedicines();
    medicines = res.medicines;
  } catch {
    medicines = [];
  }

  const flagshipMedicine =
    medicines.find((m) => m.id === 'med-ashwa') ?? medicines[0];
  const featuredMedicines = medicines.slice(0, 4);

  return (
    <div className="pb-24">
      {/* Single Above-the-Fold Split Hero (min-h-[480px]) */}
      <section className="py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:min-h-[480px]">
            {/* Left Column (6 cols) */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center rounded-full border border-border bg-surface px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                CLINICAL BOTANICALS • BATCH VERIFIED
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-[52px] tracking-tight text-ink leading-[1.08]">
                <strong className="font-sans font-bold">
                  Standardized botanical medicine,
                </strong>{' '}
                <span className="font-serif font-normal italic text-ink/90">
                  verified for daily recovery.
                </span>
              </h1>

              <p className="max-w-lg text-sm sm:text-base text-ink-muted leading-relaxed">
                OTC adaptogens and Rx formulations tracked to every FEFO batch with licensed pharmacist review.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/collections"
                  className="inline-flex h-11 items-center gap-3 rounded-full bg-brand pl-6 pr-2 text-sm font-medium text-brand-foreground hover:bg-brand-hover transition-colors"
                >
                  <span>Browse Formulary</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-foreground text-brand">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
                <Link
                  href="/prescriptions"
                  className="inline-flex h-11 items-center rounded-full border border-border bg-surface px-6 text-sm font-medium text-ink hover:bg-surface-muted transition-colors"
                >
                  Upload Prescription
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 text-xs font-medium text-ink-muted">
                <span className="text-ink">FEFO Batch Verified</span>
                <span aria-hidden="true">•</span>
                <span>Licensed Rx Review</span>
                <span aria-hidden="true">•</span>
                <span className="font-mono text-brand">Zero Expired Dispatch</span>
              </div>
            </div>

            {/* Right Column (6 cols): Visual Product Spotlight Showcase */}
            <div className="lg:col-span-6">
              <HeroSpotlightCard
                mode="ecoplantix"
                imageSrc="/images/ecoplantix-hero.jpg"
                imageAlt="Standardized Ashwagandha Root Extract and Clinical Botanical Bottles"
                batchBadge="FEFO Tracked • 5% Withanolides"
                title={flagshipMedicine?.name ?? 'Ashwagandha Root Extract'}
                subtitle="Standardized OTC extract · Clinical potency"
                pricePaise={flagshipMedicine?.pricePaise ?? 49900}
                href={`/medicines/${flagshipMedicine?.id ?? 'med-ashwa'}`}
                medicine={flagshipMedicine}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8-Column Visual Shop by Formulation Grid */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium text-ink">
              Shop by Category
            </h2>
            <Link
              href="/collections"
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {ECO_CATEGORY_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.label}
                  href={tile.href}
                  className="group rounded-2xl border border-border bg-surface p-4 flex flex-col items-center text-center gap-3 hover:bg-surface-muted/70 transition-colors"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-canvas border border-border text-brand group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-ink leading-tight">
                    {tile.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Formulations Grid (Limited to 4) */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                Ecoplantix Formulary
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-ink">
                Featured Formulations
              </h2>
            </div>

            <Link
              href="/collections"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredMedicines.map((med) => (
              <MedicineCard key={med.id} medicine={med} />
            ))}
          </div>
        </div>
      </section>

      {/* Mid-Page Clinical Quality & FEFO Section */}
      <section className="py-12 border-t border-border bg-surface-muted/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              Clinical Quality &amp; FEFO
            </p>
            <p className="text-2xl sm:text-3xl leading-[1.3] text-ink">
              <strong className="font-sans font-bold">
                Clinical Ayurveda standardized for safety and potency.
              </strong>{' '}
              <span className="font-serif font-normal text-ink/90">
                Ecoplantix tracks every formulation down to its FEFO manufacturing batch, ensuring zero expired dispatch and licensed pharmacist sign-off.
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl border border-border bg-surface divide-y sm:divide-y-0 sm:divide-x divide-border">
            <div className="flex items-center gap-3.5 p-5">
              <ShieldCheck className="h-5 w-5 text-brand shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ink">FEFO Enforced</p>
                <p className="text-[11px] text-ink-muted">Earliest expiry dispatched first</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 p-5">
              <ClipboardCheck className="h-5 w-5 text-brand shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ink">Pharmacist Review</p>
                <p className="text-[11px] text-ink-muted">Verified Rx approval gate</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 p-5">
              <FlaskConical className="h-5 w-5 text-brand shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ink">Batch Audit Trail</p>
                <p className="text-[11px] text-ink-muted">Lot-level recall traceability</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 p-5">
              <FileText className="h-5 w-5 text-brand shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ink">Unified SSO</p>
                <p className="text-[11px] text-ink-muted">Shared addresses &amp; orders</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
