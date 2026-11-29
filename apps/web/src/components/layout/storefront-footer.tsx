'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/providers/app-providers';

export function StorefrontFooter() {
  const { store, switchStore } = useApp();

  return (
    <footer className="border-t border-border bg-surface-muted/60 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <p className="font-serif text-xl font-semibold text-ink">
              {store === 'organic' ? 'Bijjam Farms' : 'Ecoplantix'}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">
              {store === 'organic'
                ? 'Small-batch regenerative organic foods, stoneground grains, and A2 Bilona ghee traced directly to our partner farms.'
                : 'Clinically standardized Ayurvedic & botanical formulations with strict FEFO batch traceability and pharmacist oversight.'}
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              Unified Account
            </p>
            <ul className="space-y-2 text-ink">
              <li>
                <Link href="/account" className="hover:text-brand transition-colors">
                  Account Dashboard
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-brand transition-colors">
                  Sign In (SSO)
                </Link>
              </li>
              <li>
                <Link href="/auth/register" className="hover:text-brand transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              Switch Storefront
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => switchStore('organic')}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  store === 'organic'
                    ? 'border-brand bg-brand text-brand-foreground'
                    : 'border-border bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                Bijjam Farms (Organic)
              </button>
              <button
                type="button"
                onClick={() => switchStore('ecoplantix')}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  store === 'ecoplantix'
                    ? 'border-brand bg-brand text-brand-foreground'
                    : 'border-border bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                Ecoplantix (Medicines)
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <p>© {new Date().getFullYear()} Bijjam Farms & Ecoplantix Unified Commerce.</p>
          <p className="font-mono">Domain: {store.toUpperCase()}</p>
        </div>
      </div>
    </footer>
  );
}
