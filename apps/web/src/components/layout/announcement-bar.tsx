'use client';

import React from 'react';
import { useApp } from '@/components/providers/app-providers';

export function AnnouncementBar() {
  const { store } = useApp();

  const messages =
    store === 'ecoplantix'
      ? [
          'FEFO Batch Verified · Zero Expired Dispatch',
          'Licensed Pharmacist Rx Review · Clinical Safety',
          'Unified Bijjam SSO · One Account Across Both Stores',
        ]
      : [
          '10% OFF orders above ₹3,000 · Use Code TBIF10',
          'Enjoy Free Shipping on orders above ₹1,499',
          'Bijjam Collective · 15% Member Pricing Always',
        ];

  const track = [...messages, ...messages];

  return (
    <div className="h-9 overflow-hidden bg-brand text-brand-foreground border-b border-border/20 flex items-center">
      <div className="animate-marquee items-center text-[11px] font-medium tracking-wide">
        {track.map((msg, idx) => (
          <span key={idx} className="inline-flex items-center shrink-0 px-8">
            <span>{msg}</span>
            <span className="ml-16 opacity-40" aria-hidden="true">
              •
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
