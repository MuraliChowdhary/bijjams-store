'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, Check, FlaskConical, Heart, ShieldAlert } from 'lucide-react';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Button } from '@/components/ui/button';
import type { Medicine } from '@/lib/types';

const CLINICAL_METADATA: Record<
  string,
  { composition: string; form: string; strength: string }
> = {
  'med-ashwa': {
    composition: 'Withania somnifera (5% Withanolides)',
    form: 'Veg Capsules',
    strength: '500 mg',
  },
  'med-triphala': {
    composition: 'Amalaki · Bibhitaki · Haritaki (1:1:1)',
    form: 'Compressed Tablets',
    strength: '750 mg',
  },
  'med-liver-rx': {
    composition: 'Bhumi Amla · Kalmegh · Kutki Extract',
    form: 'Oral Syrup',
    strength: '200 ml',
  },
  'med-joint-rx': {
    composition: 'Shallaki (Boswellia) · Guggulu · Nirgundi',
    form: 'Clinical Tablets',
    strength: '650 mg',
  },
};

export function MedicineCard({ medicine }: { medicine: Medicine }) {
  const { addToEcoCart, isFavorited, toggleFavorite } = useApp();
  const [notified, setNotified] = useState(false);
  const wishlisted = isFavorited(medicine.id, 'ECOPLANTIX');

  const meta = CLINICAL_METADATA[medicine.id] ?? {
    composition: 'Standardized Botanical Extract',
    form: 'Clinical Formulation',
    strength: 'Standard Dose',
  };

  const isPreLaunch = medicine.stockStatus === 'PRE_LAUNCH';
  const isOutOfStock = medicine.stockStatus === 'OUT_OF_STOCK';

  function handleAction() {
    if (isPreLaunch) {
      setNotified(true);
      return;
    }
    if (isOutOfStock) return;
    addToEcoCart(medicine, 1);
  }

  return (
    <article className="group flex flex-col rounded-2xl border border-border bg-surface transition-colors">
      {/* Fixed aspect-square image container per design skill */}
      <div className="relative aspect-square w-full overflow-hidden rounded-t-2xl bg-surface-muted">
        <Link
          href={`/medicines/${medicine.id}`}
          className="flex h-full w-full flex-col items-center justify-center p-6 text-center transition-transform duration-500 ease-out group-hover:scale-105"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-canvas text-brand">
            <FlaskConical className="h-7 w-7" />
          </div>
          <span className="mt-3 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            {meta.form} · {meta.strength}
          </span>
        </Link>

        {/* Top-left floating badge */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {medicine.requiresPrescription ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-danger px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              <ShieldAlert className="h-3 w-3" />
              <span>RX REQUIRED</span>
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-border bg-canvas/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand">
              OTC
            </span>
          )}
          {isPreLaunch && (
            <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              PRE-LAUNCH
            </span>
          )}
        </div>

        {/* Top-right 40x40px favorites button */}
        <button
          type="button"
          onClick={() => toggleFavorite(medicine.id, 'ECOPLANTIX')}
          aria-label="Save to favorites"
          className="absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-canvas/90 text-ink transition-colors hover:bg-surface cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              wishlisted ? 'fill-[#D97757] text-[#D97757]' : 'text-ink-muted'
            }`}
          />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-5 gap-4">
        <div className="space-y-2">
          <p className="font-mono text-[11px] text-brand">{meta.composition}</p>
          <Link href={`/medicines/${medicine.id}`} className="block">
            <h3 className="font-serif text-lg font-semibold leading-snug text-ink group-hover:text-brand transition-colors">
              {medicine.name}
            </h3>
          </Link>
          <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
            {medicine.description}
          </p>
        </div>

        <div className="space-y-3 border-t border-border/60 pt-3">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-base font-semibold text-ink">
              {formatPaise(medicine.pricePaise)}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">
              FEFO Batch Tracked
            </span>
          </div>

          <Button
            type="button"
            onClick={handleAction}
            disabled={isOutOfStock}
            variant={isPreLaunch ? 'outline' : 'default'}
            className="w-full h-10 rounded-full"
          >
            {isPreLaunch ? (
              notified ? (
                <>
                  <Check className="h-4 w-4 text-success" />
                  <span>Notify List Joined</span>
                </>
              ) : (
                <>
                  <Bell className="h-4 w-4" />
                  <span>Notify Me</span>
                </>
              )
            ) : isOutOfStock ? (
              'Out of Stock'
            ) : (
              'Add to Rx Basket'
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
