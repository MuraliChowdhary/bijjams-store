'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Plus, ShieldCheck } from 'lucide-react';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import type { Medicine, OrganicProduct } from '@/lib/types';

interface HeroSpotlightCardProps {
  mode: 'organic' | 'ecoplantix';
  imageSrc: string;
  imageAlt: string;
  batchBadge: string;
  title: string;
  subtitle: string;
  pricePaise: number;
  href: string;
  organicProduct?: OrganicProduct;
  medicine?: Medicine;
}

export function HeroSpotlightCard({
  mode,
  imageSrc,
  imageAlt,
  batchBadge,
  title,
  subtitle,
  pricePaise,
  href,
  organicProduct,
  medicine,
}: HeroSpotlightCardProps) {
  const { addToOrganicCart, addToEcoCart } = useApp();
  const [added, setAdded] = useState(false);

  async function handleQuickAdd() {
    if (mode === 'organic' && organicProduct?.variants[0]) {
      await addToOrganicCart(organicProduct.variants[0].id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } else if (mode === 'ecoplantix' && medicine) {
      addToEcoCart(medicine, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    }
  }

  return (
    <div className="relative h-[400px] sm:h-[460px] lg:h-[480px] w-full overflow-hidden rounded-2xl border border-border bg-surface-muted">
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover"
      />

      {/* Top-left floating glass batch/purity badge */}
      <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-canvas/85 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-ink backdrop-blur-md">
        <ShieldCheck className="h-3.5 w-3.5 text-brand" />
        <span>{batchBadge}</span>
      </div>

      {/* Bottom floating quick-add spotlight card */}
      <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/40 bg-canvas/90 p-4 backdrop-blur-md flex items-center justify-between gap-4">
        <Link href={href} className="min-w-0 flex-1 group">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
            Flagship Spotlight
          </p>
          <p className="truncate font-serif text-base sm:text-lg font-medium text-ink group-hover:text-brand transition-colors">
            {title}
          </p>
          <p className="truncate text-xs text-ink-muted">{subtitle}</p>
        </Link>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="font-mono text-sm font-semibold text-ink">
            {formatPaise(pricePaise)}
          </span>
          {(organicProduct?.variants[0] || medicine) ? (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-xs font-medium text-brand-foreground hover:bg-brand-hover transition-colors cursor-pointer"
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Quick Add</span>
                </>
              )}
            </button>
          ) : (
            <Link
              href={href}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand text-brand-foreground hover:bg-brand-hover transition-colors"
              aria-label={`View ${title}`}
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
