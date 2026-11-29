'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Check,
  FileCheck2,
  Heart,
  Leaf,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import { formatPaise } from '@/lib/utils';
import { resolveOrganicCategoryBySlug } from '@/lib/catalog';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { OrganicProduct, ProductVariant } from '@/lib/types';

const SAMPLE_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Meenakshi R.',
    city: 'Bengaluru',
    rating: 5,
    comment:
      'Rich granular texture and unmistakable aroma. Knowing the exact farm origin gives real peace of mind.',
  },
  {
    id: 'rev-2',
    author: 'Siddharth K.',
    city: 'Hyderabad',
    rating: 5,
    comment:
      'Switched our entire kitchen pantry here — the Collective 15% pricing makes monthly restocks effortless.',
  },
];

export function PdpClient({ product }: { product: OrganicProduct }) {
  const { addToOrganicCart, membership, isFavorited, toggleFavorite } = useApp();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0]
  );
  const [adding, setAdding] = useState(false);
  const [notified, setNotified] = useState(false);
  const wishlisted = isFavorited(product.id, 'ORGANIC');

  const isPreLaunch = product.stockStatus === 'PRE_LAUNCH';
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK';

  const activePrice = selectedVariant?.pricePaise ?? 0;
  const mrpPaise = Math.round(activePrice * 1.12);
  const memberPricePaise =
    selectedVariant?.memberPricePaise ?? Math.round(activePrice * 0.85);

  async function handleAction() {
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

  const categorySlug =
    resolveOrganicCategoryBySlug(product.category.name)?.slug ?? 'a2-ghee-oils';

  return (
    <div className="py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <nav className="flex items-center gap-2 text-xs text-ink-muted">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/collections/${categorySlug}`}
            className="hover:text-ink transition-colors"
          >
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-ink font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-border bg-surface-muted flex flex-col items-center justify-center p-10 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-border bg-canvas text-brand">
                <Leaf className="h-10 w-10" />
              </div>
              <p className="mt-5 font-serif text-2xl text-ink">
                {product.name}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-ink-muted">
                {product.category.name}
              </p>

              <div className="absolute left-4 top-4 flex gap-2">
                {isPreLaunch ? (
                  <Badge variant="accent">PRE-LAUNCH</Badge>
                ) : (
                  <Badge variant="default">FARM DIRECT</Badge>
                )}
              </div>
            </div>
          </div>

          {/* Product Info & Selector */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {product.concernTags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>

              <div className="flex items-start justify-between gap-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink leading-tight">
                  {product.name}
                </h1>
                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id, 'ORGANIC')}
                  aria-label="Save to favorites"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface hover:bg-surface-muted transition-colors cursor-pointer"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      wishlisted ? 'fill-[#D97757] text-[#D97757]' : 'text-ink-muted'
                    }`}
                  />
                </button>
              </div>

              <p className="text-base text-ink-muted leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Pricing */}
            <div className="rounded-xl border border-border bg-surface p-5 space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-2xl font-semibold text-ink">
                  {formatPaise(membership ? memberPricePaise : activePrice)}
                </span>
                <span className="font-mono text-sm text-ink-muted line-through">
                  {formatPaise(membership ? activePrice : mrpPaise)}
                </span>
              </div>
              <p className="flex items-center gap-1.5 text-xs font-medium text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  Collective Member Price:{' '}
                  <strong className="font-mono">
                    {formatPaise(memberPricePaise)}
                  </strong>{' '}
                  (15% off)
                </span>
              </p>
            </div>

            {/* Variant Selector */}
            {product.variants.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  Select Pack Size
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v) => {
                    const active = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`rounded-lg border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-brand bg-brand text-brand-foreground'
                            : 'border-border bg-surface text-ink hover:bg-surface-muted'
                        }`}
                      >
                        <span className="block text-xs font-semibold">
                          {v.weightLabel}
                        </span>
                        <span className="font-mono text-[11px] opacity-90">
                          {formatPaise(v.pricePaise)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <Button
              type="button"
              size="lg"
              variant={isPreLaunch ? 'outline' : 'default'}
              className="w-full"
              disabled={adding || isOutOfStock || (!isPreLaunch && !selectedVariant)}
              onClick={handleAction}
            >
              {isPreLaunch ? (
                notified ? (
                  <>
                    <Check className="h-4 w-4 text-success" />
                    <span>Added to Harvest Notify List</span>
                  </>
                ) : (
                  <>
                    <Bell className="h-4 w-4" />
                    <span>Notify Me When Harvested</span>
                  </>
                )
              ) : isOutOfStock ? (
                'Out of Stock'
              ) : adding ? (
                'Adding to Basket…'
              ) : (
                `Add to Cart · ${formatPaise(
                  membership ? memberPricePaise : activePrice
                )}`
              )}
            </Button>

            {/* Farm Traceability & Lab Report Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
              <Card>
                <CardContent className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
                    <MapPin className="h-4 w-4" />
                    <span>Farm Origin</span>
                  </div>
                  <p className="text-sm font-medium text-ink">
                    {product.farmDetails ?? 'Bijjam Partner Regenerative Farm'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
                    <FileCheck2 className="h-4 w-4" />
                    <span>Lab Transparency</span>
                  </div>
                  {product.labReportUrl ? (
                    <a
                      href={product.labReportUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-medium text-brand underline"
                    >
                      View Batch NABL Certificate
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-ink">
                      Batch Purity &amp; Residue Verified
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="border-t border-border pt-12 space-y-6">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Community Reviews
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {SAMPLE_REVIEWS.map((rev) => (
              <Card key={rev.id}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">
                      {rev.author}{' '}
                      <span className="font-normal text-ink-muted">
                        · {rev.city}
                      </span>
                    </p>
                    <div className="flex items-center gap-0.5 text-accent">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    “{rev.comment}”
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
