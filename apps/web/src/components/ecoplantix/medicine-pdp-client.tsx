'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  Check,
  FlaskConical,
  Heart,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Medicine } from '@/lib/types';

export function MedicinePdpClient({ medicine }: { medicine: Medicine }) {
  const { addToEcoCart, isFavorited, toggleFavorite } = useApp();
  const [notified, setNotified] = useState(false);
  const wishlisted = isFavorited(medicine.id, 'ECOPLANTIX');

  const isPreLaunch = medicine.stockStatus === 'PRE_LAUNCH';
  const isOutOfStock = medicine.stockStatus === 'OUT_OF_STOCK';
  const activeBatches = medicine.batches ?? [];
  const totalStock = activeBatches.reduce((sum, b) => sum + b.stockQuantity, 0);

  const categorySlug = medicine.requiresPrescription
    ? 'rx-formulations'
    : 'otc-botanicals';

  return (
    <div className="py-10 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        <nav className="flex items-center gap-2 text-xs text-ink-muted">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/collections/${categorySlug}`}
            className="hover:text-ink transition-colors"
          >
            {medicine.requiresPrescription ? 'Rx Formulations' : 'OTC Botanicals'}
          </Link>
          <span>/</span>
          <span className="text-ink font-medium truncate">{medicine.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-square w-full rounded-xl border border-border bg-surface-muted flex flex-col items-center justify-center p-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-border bg-canvas text-brand">
                <FlaskConical className="h-9 w-9" />
              </div>
              <p className="mt-4 font-serif text-xl text-ink">{medicine.name}</p>
              <div className="absolute left-4 top-4">
                {medicine.requiresPrescription ? (
                  <Badge variant="danger">RX REQUIRED</Badge>
                ) : (
                  <Badge variant="default">OTC FORMULATION</Badge>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink">
                  {medicine.name}
                </h1>
                <button
                  type="button"
                  onClick={() => toggleFavorite(medicine.id, 'ECOPLANTIX')}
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
                {medicine.description}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 flex items-center justify-between">
              <div>
                <span className="font-mono text-2xl font-semibold text-ink">
                  {formatPaise(medicine.pricePaise)}
                </span>
                <p className="text-xs text-ink-muted mt-0.5">
                  Available non-expired stock:{' '}
                  <span className="font-mono font-semibold text-ink">
                    {totalStock} units
                  </span>
                </p>
              </div>
              <Badge variant={totalStock > 0 ? 'success' : 'outline'}>
                {totalStock > 0 ? 'FEFO Ready' : 'No Active Batches'}
              </Badge>
            </div>

            <Button
              type="button"
              size="lg"
              variant={isPreLaunch ? 'outline' : 'default'}
              className="w-full"
              disabled={isOutOfStock}
              onClick={() => {
                if (isPreLaunch) {
                  setNotified(true);
                  return;
                }
                addToEcoCart(medicine, 1);
              }}
            >
              {isPreLaunch ? (
                notified ? (
                  <>
                    <Check className="h-4 w-4 text-success" />
                    <span>Added to Notify List</span>
                  </>
                ) : (
                  <>
                    <Bell className="h-4 w-4" />
                    <span>Notify Me When Available</span>
                  </>
                )
              ) : isOutOfStock ? (
                'Out of Stock'
              ) : (
                `Add to Rx Basket · ${formatPaise(medicine.pricePaise)}`
              )}
            </Button>

            {/* Contraindications & Safety Info */}
            <Card>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink">
                  <AlertTriangle className="h-4 w-4 text-accent" />
                  <span>Contraindications &amp; Clinical Safety</span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Consult a qualified Ayurvedic physician before use during pregnancy, lactation, or alongside prescription anticoagulants and hepatotoxic medications. Discontinue if hypersensitivity occurs.
                </p>
                {medicine.requiresPrescription && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-danger">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>
                      Requires a valid uploaded prescription approved by a licensed Ecoplantix Pharmacist.
                    </span>
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Active FEFO Batches */}
            <Card>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Active FEFO Dispatch Queue (Earliest Expiry First)</span>
                </div>
                {activeBatches.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    No non-expired batches currently in stock.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {activeBatches.map((batch, idx) => (
                      <div
                        key={batch.id}
                        className="flex items-center justify-between rounded-lg border border-border bg-canvas px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-mono font-semibold text-ink">
                            {batch.batchNumber}
                          </span>
                          {idx === 0 && (
                            <span className="ml-2 rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                              NEXT DISPATCH
                            </span>
                          )}
                        </div>
                        <div className="text-right font-mono text-ink-muted">
                          <span>
                            Exp{' '}
                            {new Date(batch.expiryDate).toLocaleDateString(
                              'en-IN'
                            )}
                          </span>
                          <span className="ml-3 text-ink font-semibold">
                            {batch.stockQuantity} qty
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
