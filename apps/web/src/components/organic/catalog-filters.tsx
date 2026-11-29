'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const CONCERN_PILLS = ['Low GI', 'Digestive', 'Immunity'];

interface CatalogFiltersProps {
  categories: string[];
  activeConcern?: string;
  activeCategory?: string;
}

export function CatalogFilters({
  categories,
  activeConcern,
  activeCategory,
}: CatalogFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateFilter(key: 'concern' | 'category', value?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || params.get(key) === value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : '/', { scroll: false });
  }

  return (
    <div className="space-y-4">
      {/* Shop by Concern */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted shrink-0">
          Shop by Concern
        </span>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => updateFilter('concern', undefined)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              !activeConcern
                ? 'border-brand bg-brand text-brand-foreground'
                : 'border-border bg-surface text-ink hover:bg-surface-muted'
            }`}
          >
            All Concerns
          </button>
          {CONCERN_PILLS.map((concern) => {
            const active = activeConcern === concern;
            return (
              <button
                key={concern}
                type="button"
                onClick={() => updateFilter('concern', concern)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-brand bg-brand text-brand-foreground'
                    : 'border-border bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {concern}
              </button>
            );
          })}
        </div>
      </div>

      {/* Shop by Category */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted shrink-0">
          Shop by Category
        </span>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => updateFilter('category', undefined)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              !activeCategory
                ? 'border-ink bg-ink text-canvas'
                : 'border-border bg-surface text-ink hover:bg-surface-muted'
            }`}
          >
            All Categories
          </button>
          {categories.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => updateFilter('category', category)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-border bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
