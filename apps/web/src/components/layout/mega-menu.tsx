'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { StoreSlug } from '@/lib/store';

export interface DropdownLink {
  label: string;
  href: string;
}

const ORGANIC_CATEGORY_LINKS: DropdownLink[] = [
  { label: 'All Harvests', href: '/collections' },
  { label: 'A2 Ghee & Oils', href: '/collections/a2-ghee-oils' },
  { label: 'Heritage Grains & Flours', href: '/collections/heritage-grains-flours' },
  { label: 'Raw Honey & Preserves', href: '/collections/raw-honey-preserves' },
  { label: 'Khapli Wheat Atta', href: '/products/org-khapli' },
  { label: 'A2 Gir Cow Ghee', href: '/products/org-ghee' },
];

const ORGANIC_CONCERN_LINKS: DropdownLink[] = [
  { label: 'Low GI & Metabolic', href: '/concerns/low-gi' },
  { label: 'Digestive Health', href: '/concerns/digestive' },
  { label: 'Daily Immunity', href: '/concerns/immunity' },
  { label: 'Bijjam Collective', href: '/collective' },
];

const ECO_CATEGORY_LINKS: DropdownLink[] = [
  { label: 'All Formulations', href: '/collections' },
  { label: 'OTC Botanicals', href: '/collections/otc-botanicals' },
  { label: 'Rx Formulations', href: '/collections/rx-formulations' },
  { label: 'Upload Prescription', href: '/prescriptions' },
];

const ECO_CONCERN_LINKS: DropdownLink[] = [
  { label: 'Stress & Vitality', href: '/concerns/stress-vitality' },
  { label: 'Digestive Care', href: '/concerns/digestive-care' },
  { label: 'Liver Support (Rx)', href: '/concerns/liver-support' },
  { label: 'Joint Relief (Rx)', href: '/concerns/joint-relief' },
];

interface MegaMenuProps {
  openMenu: 'categories' | 'concern' | null;
  store: StoreSlug;
  onClose: () => void;
}

export function MegaMenu({ openMenu, store, onClose }: MegaMenuProps) {
  if (!openMenu) return null;

  const links =
    store === 'ecoplantix'
      ? openMenu === 'categories'
        ? ECO_CATEGORY_LINKS
        : ECO_CONCERN_LINKS
      : openMenu === 'categories'
        ? ORGANIC_CATEGORY_LINKS
        : ORGANIC_CONCERN_LINKS;

  return (
    <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-[390px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface p-5 shadow-[0_8px_30px_rgba(20,20,19,0.06)]">
      <div className="grid grid-cols-2 gap-x-8 gap-y-2.5">
        {links.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            onClick={onClose}
            className="py-1 text-[13.5px] font-normal text-ink/85 hover:text-ink transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="mt-4 border-t border-border/70 pt-3 flex items-center justify-between">
        <span className="text-[11px] text-ink-muted">
          {store === 'ecoplantix' ? 'Clinical Ayurveda' : 'Regenerative Pantry'}
        </span>
        <Link
          href="/collections"
          onClick={onClose}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink hover:text-brand transition-colors"
        >
          <span>Shop All</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
