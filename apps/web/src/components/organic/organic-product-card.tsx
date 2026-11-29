'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, Heart, Leaf, Sparkles, Check } from 'lucide-react';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Button } from '@/components/ui/button';
import type { OrganicProduct, ProductVariant } from '@/lib/types';

interface OrganicProductCardProps {
  product: OrganicProduct;
  highlighted?: boolean;
}

export function OrganicProductCard({
  product,
  highlighted = false,
}: OrganicProductCardProps) {
  const { addToOrganicCart, membership, isFavorited, toggleFavorite } = useApp();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0]
  );
  const [notified, setNotified] = useState(false);
  const [adding, setAdding] = useState(false);
  const wishlisted = isFavorited(product.id, 'ORGANIC');

  const isPreLaunch = product.stockStatus === 'PRE_LAUNCH';
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK';

  const activePrice = selectedVariant?.pricePaise ?? 0;
  const mrpPaise = Math.round(activePrice * 1.12);
  const memberPricePaise =
    selectedVariant?.memberPricePaise ?? Math.round(activePrice * 0.85);

  async function handlePrimaryAction() {
    if (isPreLaunch) {
      setNotified(true);
      return;
    }
    if (!selectedVariant || isOutOfStock) return;
    setAdding(true);
    try {
      await addToOrganicCart(selectedVariant.id, 1);
    } finally {
      setAdding(false);
    }
  }

  return (
    <article
      className={`group flex flex-col rounded-2xl border bg-surface transition-colors ${
        highlighted ? 'border-brand ring-2 ring-brand/20' : 'border-border'
      }`}
    >
      {/* Fixed aspect-[4/5] image container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-2xl bg-surface-muted">
        <Link
          href={`/products/${product.id}`}
          className="flex h-full w-full items-center justify-center p-6 transition-transform duration-500 ease-out group-hover:scale-105"
        >
          <div className="flex flex-col items-center text-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-canvas text-brand">
              <Leaf className="h-7 w-7" />
            </div>
            <span className="font-serif text-sm text-ink-muted max-w-[160px] leading-snug">
              {product.category.name}
            </span>
          </div>
        </Link>

        {/* Top-left floating badge */}
        <div className="absolute left-3 top-3">
          {isPreLaunch ? (
            <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              PRE-LAUNCH
            </span>
          ) : isOutOfStock ? (
            <span className="inline-flex items-center rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              SOLD OUT
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-border bg-canvas/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand">
              BESTSELLER
            </span>
          )}
        </div>

        {/* Top-right 40x40px wishlist touch target */}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id, 'ORGANIC')}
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

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 gap-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {product.concernTags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-muted"
              >
                {tag}
              </span>
            ))}
          </div>

          <Link href={`/products/${product.id}`} className="block">
            <h3 className="font-serif text-lg font-semibold leading-snug text-ink group-hover:text-brand transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Compact pill-based pack-size selector */}
          {product.variants.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {product.variants.map((variant) => {
                const active = selectedVariant?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-brand bg-brand text-brand-foreground'
                        : 'border-border bg-canvas text-ink hover:bg-surface-muted'
                    }`}
                  >
                    {variant.weightLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Pricing + Primary CTA */}
        <div className="space-y-3 pt-2 border-t border-border/60">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-semibold text-ink">
                {formatPaise(membership ? memberPricePaise : activePrice)}
              </span>
              <span className="font-mono text-xs text-ink-muted line-through">
                {formatPaise(membership ? activePrice : mrpPaise)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent">
              <Sparkles className="h-3 w-3" />
              <span>Member {formatPaise(memberPricePaise)}</span>
            </span>
          </div>

          <Button
            type="button"
            onClick={handlePrimaryAction}
            disabled={adding || isOutOfStock || (!isPreLaunch && !selectedVariant)}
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
            ) : adding ? (
              'Adding…'
            ) : (
              'Add to Cart'
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
