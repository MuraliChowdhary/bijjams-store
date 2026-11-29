'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  FlaskConical,
  Leaf,
  Package,
  RotateCcw,
  Truck,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { EcoplantixOrder, OrganicOrder } from '@/lib/types';

type OrderTab = 'ALL' | 'ORGANIC' | 'ECOPLANTIX' | 'ACTIVE' | 'DELIVERED';

type UnifiedOrder =
  | { kind: 'ORGANIC'; order: OrganicOrder }
  | { kind: 'ECOPLANTIX'; order: EcoplantixOrder };

const ORGANIC_STEPS = [
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

const ECO_STEPS = [
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'DISPENSED', label: 'Dispensed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
];

function getStepIndex(kind: 'ORGANIC' | 'ECOPLANTIX', status: string): number {
  const steps = kind === 'ORGANIC' ? ORGANIC_STEPS : ECO_STEPS;
  if (status === 'PENDING') return 0;
  const idx = steps.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

export default function OrdersPage() {
  const {
    user,
    token,
    authLoading,
    openAuthModal,
    addToOrganicCart,
    addToEcoCart,
    switchStore,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<OrderTab>('ALL');
  const [organicOrders, setOrganicOrders] = useState<OrganicOrder[]>([]);
  const [ecoOrders, setEcoOrders] = useState<EcoplantixOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [orgRes, ecoRes] = await Promise.all([
        api.organic.listOrders(token).catch(() => ({ orders: [] })),
        api.ecoplantix.listOrders(token).catch(() => ({ orders: [] })),
      ]);
      setOrganicOrders(orgRes.orders);
      setEcoOrders(ecoRes.orders);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) void loadOrders();
  }, [token, loadOrders]);

  const combined = useMemo<UnifiedOrder[]>(() => {
    const list: UnifiedOrder[] = [
      ...organicOrders.map((order): UnifiedOrder => ({ kind: 'ORGANIC', order })),
      ...ecoOrders.map((order): UnifiedOrder => ({ kind: 'ECOPLANTIX', order })),
    ];
    return list.sort(
      (a, b) =>
        new Date(b.order.createdAt).getTime() -
        new Date(a.order.createdAt).getTime()
    );
  }, [organicOrders, ecoOrders]);

  const counts = useMemo(
    () => ({
      all: combined.length,
      organic: organicOrders.length,
      ecoplantix: ecoOrders.length,
      active: combined.filter(
        (u) => !['DELIVERED', 'CANCELLED'].includes(u.order.status)
      ).length,
      delivered: combined.filter((u) => u.order.status === 'DELIVERED').length,
    }),
    [combined, organicOrders.length, ecoOrders.length]
  );

  const filtered = useMemo(() => {
    switch (tab) {
      case 'ORGANIC':
        return combined.filter((u) => u.kind === 'ORGANIC');
      case 'ECOPLANTIX':
        return combined.filter((u) => u.kind === 'ECOPLANTIX');
      case 'ACTIVE':
        return combined.filter(
          (u) => !['DELIVERED', 'CANCELLED'].includes(u.order.status)
        );
      case 'DELIVERED':
        return combined.filter((u) => u.order.status === 'DELIVERED');
      default:
        return combined;
    }
  }, [combined, tab]);

  async function handleReorder(entry: UnifiedOrder) {
    if (entry.kind === 'ORGANIC') {
      switchStore('organic');
      for (const item of entry.order.items) {
        await addToOrganicCart(item.variantId, item.quantity);
      }
      showToast('Organic items added to your Farm Basket.', 'success');
    } else {
      switchStore('ecoplantix');
      const meds = await api.ecoplantix.listMedicines().catch(() => ({ medicines: [] }));
      for (const item of entry.order.items) {
        const found = meds.medicines.find((m) => m.id === item.medicineId);
        if (found) addToEcoCart(found, item.quantity);
      }
      showToast('Medicines added to your Rx Basket.', 'success');
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="h-44 rounded-2xl border border-border bg-surface animate-pulse" />
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-4">
        <Package className="mx-auto h-10 w-10 text-brand" />
        <h1 className="font-serif text-3xl font-medium text-ink">
          My Orders &amp; Tracking
        </h1>
        <p className="text-sm text-ink-muted">
          Sign in to track your Bijjam Farms harvests and Ecoplantix medicine dispatches.
        </p>
        <Button className="rounded-full" onClick={() => openAuthModal('login')}>
          Sign In to View Orders
        </Button>
      </div>
    );
  }

  const tabs: Array<{ key: OrderTab; label: string; count: number }> = [
    { key: 'ALL', label: 'All Orders', count: counts.all },
    { key: 'ORGANIC', label: 'Bijjam Farms (Organic)', count: counts.organic },
    { key: 'ECOPLANTIX', label: 'Ecoplantix (Medicine)', count: counts.ecoplantix },
    { key: 'ACTIVE', label: 'Active / In-Transit', count: counts.active },
    { key: 'DELIVERED', label: 'Delivered', count: counts.delivered },
  ];

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              Unified Order Tracking
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-ink">
              My Orders &amp; Tracking
            </h1>
          </div>
          <Link
            href="/account"
            className="text-xs font-medium text-brand hover:underline"
          >
            ← Back to Profile &amp; Addresses
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                tab === t.key
                  ? 'border-ink bg-ink text-canvas'
                  : 'border-border bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              {t.label} <span className="font-mono opacity-80">({t.count})</span>
            </button>
          ))}
        </div>

        {/* Orders List */}
        {loading && combined.length === 0 ? (
          <div className="h-44 rounded-2xl border border-border bg-surface animate-pulse" />
        ) : filtered.length === 0 ? (
          <Card className="rounded-2xl">
            <CardContent className="p-12 text-center space-y-3">
              <Truck className="mx-auto h-8 w-8 text-ink-muted" />
              <p className="font-serif text-xl text-ink">No orders in this view</p>
              <Link
                href="/collections"
                className="inline-flex h-10 items-center rounded-full bg-brand px-5 text-xs font-medium text-brand-foreground"
              >
                Explore Storefront
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-5">
            {filtered.map((entry) => {
              const isOrganic = entry.kind === 'ORGANIC';
              const order = entry.order;
              const steps = isOrganic ? ORGANIC_STEPS : ECO_STEPS;
              const activeStep = getStepIndex(entry.kind, order.status);
              const orderNumber = `${isOrganic ? 'ORG' : 'ECO'}-${order.id
                .slice(-8)
                .toUpperCase()}`;

              return (
                <Card key={order.id} className="rounded-2xl overflow-hidden">
                  <CardContent className="p-6 space-y-5">
                    {/* Card Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-brand">
                          {isOrganic ? (
                            <Leaf className="h-5 w-5" />
                          ) : (
                            <FlaskConical className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-semibold text-ink">
                              {orderNumber}
                            </span>
                            <Badge variant={isOrganic ? 'default' : 'accent'}>
                              {isOrganic ? 'Bijjam Farms' : 'Ecoplantix'}
                            </Badge>
                          </div>
                          <p className="text-xs text-ink-muted">
                            Placed on{' '}
                            {new Date(order.createdAt).toLocaleDateString('en-IN')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Badge variant="secondary">{order.status}</Badge>
                        <span className="font-mono text-base font-semibold text-ink">
                          {formatPaise(order.totalPaise)}
                        </span>
                      </div>
                    </div>

                    {/* Visual Step-by-Step Tracker Bar */}
                    {order.status !== 'CANCELLED' && (
                      <div className="grid grid-cols-4 gap-2 pt-1">
                        {steps.map((step, idx) => {
                          const completed = idx <= activeStep;
                          return (
                            <div key={step.key} className="space-y-1.5">
                              <div
                                className={`h-1.5 w-full rounded-full ${
                                  completed ? 'bg-brand' : 'bg-border'
                                }`}
                              />
                              <p
                                className={`flex items-center gap-1 text-[11px] font-medium ${
                                  completed ? 'text-ink' : 'text-ink-muted'
                                }`}
                              >
                                {completed && (
                                  <CheckCircle2 className="h-3 w-3 text-brand shrink-0" />
                                )}
                                <span className="truncate">{step.label}</span>
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Line Items */}
                    <ul className="space-y-2 rounded-xl bg-surface-muted/50 p-4 text-xs">
                      {isOrganic
                        ? entry.order.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="text-ink font-medium">
                                {item.variant?.product?.name ?? 'Organic Item'} (
                                {item.variant?.weightLabel ?? 'Pack'}) ×{' '}
                                {item.quantity}
                              </span>
                              <span className="font-mono text-ink">
                                {formatPaise(item.pricePaise * item.quantity)}
                              </span>
                            </li>
                          ))
                        : entry.order.items.map((item) => (
                            <li key={item.id} className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-ink font-medium">
                                  {item.medicine?.name ?? 'Medicine'} ×{' '}
                                  {item.quantity}
                                </span>
                                <span className="font-mono text-ink">
                                  {formatPaise(item.pricePaise * item.quantity)}
                                </span>
                              </div>
                              {item.batchAllocations.length > 0 && (
                                <p className="font-mono text-[10px] text-ink-muted">
                                  FEFO Batches:{' '}
                                  {item.batchAllocations
                                    .map(
                                      (b) =>
                                        `${b.batch?.batchNumber ?? b.batchId} (${b.quantity})`
                                    )
                                    .join(', ')}
                                </p>
                              )}
                            </li>
                          ))}
                    </ul>

                    {/* Footer Metadata + Reorder CTA */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="text-xs text-ink-muted space-y-0.5">
                        {isOrganic && entry.order.deliverySlot && (
                          <p>Delivery Slot: {entry.order.deliverySlot}</p>
                        )}
                        {!isOrganic && entry.order.prescription && (
                          <p>
                            Linked Rx:{' '}
                            <span className="font-mono font-medium text-ink">
                              {entry.order.prescription.status}
                            </span>
                          </p>
                        )}
                        {order.trackingNumber && (
                          <p className="font-mono text-brand">
                            Tracking: {order.trackingNumber}
                            {order.courierPartner
                              ? ` (${order.courierPartner})`
                              : ''}
                          </p>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                        onClick={() => handleReorder(entry)}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reorder Items</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
