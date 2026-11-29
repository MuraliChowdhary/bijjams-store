'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import type { StoreSlug } from '@/lib/store';
import {
  ECO_CATEGORIES,
  ORGANIC_CATEGORIES,
  ORGANIC_CONCERNS,
} from '@/lib/catalog';

interface CollectionsFilterBarProps {
  store: StoreSlug;
  totalCount: number;
  activeCategory?: string;
  activeConcern?: string;
  activeStatus?: string;
  activeSort?: string;
  activeQuery?: string;
}

export function CollectionsFilterBar({
  store,
  totalCount,
  activeCategory,
  activeConcern,
  activeStatus,
  activeSort,
  activeQuery,
}: CollectionsFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setParam(key: string, value?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || params.get(key) === value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `/collections?${qs}` : '/collections');
  }

  function clearAll() {
    router.push('/collections');
  }

  const hasActiveFilters = Boolean(
    activeCategory || activeConcern || activeStatus || activeQuery || (activeSort && activeSort !== 'newest')
  );

  const categories =
    store === 'ecoplantix' ? ECO_CATEGORIES : ORGANIC_CATEGORIES;

  return (
    <div className="sticky top-16 z-30 border-b border-border bg-canvas/95 py-4 backdrop-blur-md space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Category & Concern Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setParam('category', undefined)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              !activeCategory
                ? 'border-ink bg-ink text-canvas'
                : 'border-border bg-surface text-ink hover:bg-surface-muted'
            }`}
          >
            All
          </button>

          {categories.map((cat) => {
            const active =
              activeCategory === cat.slug || activeCategory === cat.name;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setParam('category', cat.slug)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-brand bg-brand text-brand-foreground'
                    : 'border-border bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {cat.name}
              </button>
            );
          })}

          {store === 'organic' &&
            ORGANIC_CONCERNS.map((con) => {
              const active =
                activeConcern === con.slug || activeConcern === con.name;
              return (
                <button
                  key={con.slug}
                  type="button"
                  onClick={() => setParam('concern', con.slug)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-accent bg-accent text-white'
                      : 'border-border bg-surface text-ink-muted hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  {con.name}
                </button>
              );
            })}
        </div>

        {/* Status, Sort & Count */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setParam('status', 'IN_STOCK')}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeStatus === 'IN_STOCK'
                ? 'border-brand bg-brand text-brand-foreground'
                : 'border-border bg-surface text-ink hover:bg-surface-muted'
            }`}
          >
            In Stock
          </button>
          <button
            type="button"
            onClick={() => setParam('status', 'PRE_LAUNCH')}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeStatus === 'PRE_LAUNCH'
                ? 'border-accent bg-accent text-white'
                : 'border-border bg-surface text-ink hover:bg-surface-muted'
            }`}
          >
            Pre-Launch
          </button>

          <select
            value={activeSort ?? 'newest'}
            onChange={(e) => setParam('sort', e.target.value)}
            className="h-8 rounded-full border border-border bg-surface px-3 text-xs font-medium text-ink"
            aria-label="Sort products"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <span className="font-mono text-xs text-ink-muted pl-1">
            {totalCount} items
          </span>
        </div>
      </div>

      {/* Active Filter Reset Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-ink-muted">Active:</span>
          {activeQuery && (
            <button
              type="button"
              onClick={() => setParam('q', undefined)}
              className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-ink cursor-pointer"
            >
              <span>Search: “{activeQuery}”</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {activeCategory && (
            <button
              type="button"
              onClick={() => setParam('category', undefined)}
              className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-ink cursor-pointer"
            >
              <span>Category: {activeCategory}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {activeConcern && (
            <button
              type="button"
              onClick={() => setParam('concern', undefined)}
              className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-ink cursor-pointer"
            >
              <span>Concern: {activeConcern}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {activeStatus && (
            <button
              type="button"
              onClick={() => setParam('status', undefined)}
              className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-ink cursor-pointer"
            >
              <span>Status: {activeStatus}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-brand hover:underline cursor-pointer ml-1"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
