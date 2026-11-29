'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { PackageCheck, Search, ShieldAlert, Truck } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { AdminOrderRecord, AdminOrdersResponse } from '@/lib/types';

const OrderFulfillmentDrawer = dynamic(
  () =>
    import('@/components/admin/order-fulfillment-drawer').then(
      (m) => m.OrderFulfillmentDrawer
    ),
  { ssr: false }
);

type FilterTab = 'ALL' | 'ORGANIC' | 'ECOPLANTIX' | 'READY_TO_DISPATCH' | 'COMPLETED';

export default function AdminOrdersPage() {
  const { user, token, authLoading, openAuthModal } = useApp();

  const [tab, setTab] = useState<FilterTab>('ALL');
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [counts, setCounts] = useState<AdminOrdersResponse['counts']>({
    all: 0,
    organic: 0,
    ecoplantix: 0,
    readyToDispatch: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRecord | null>(
    null
  );

  const isAuthorized =
    user && (user.role === 'ADMIN' || user.role === 'OPS_MANAGER');

  const fetchOrders = useCallback(async () => {
    if (!token || !isAuthorized) return;
    setLoading(true);
    try {
      const domainParam =
        tab === 'ORGANIC' || tab === 'ECOPLANTIX' ? tab : 'ALL';
      const statusParam =
        tab === 'READY_TO_DISPATCH' || tab === 'COMPLETED' ? tab : undefined;

      const res = await api.admin.listOrders(token, {
        domain: domainParam,
        status: statusParam,
        orderNumber: search.trim() || undefined,
      });
      setOrders(res.orders);
      setCounts(res.counts);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token, isAuthorized, tab, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchOrders();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-40 rounded-xl border border-border bg-surface animate-pulse" />
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-4">
        <ShieldAlert className="mx-auto h-10 w-10 text-accent" />
        <h1 className="font-serif text-3xl font-semibold text-ink">
          Admin Order Fulfillment
        </h1>
        <p className="text-sm text-ink-muted">
          Sign in with an ADMIN or OPS_MANAGER account to manage dispatch and order fulfillment.
        </p>
        <Button onClick={() => openAuthModal('login')}>Sign In</Button>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-3">
        <ShieldAlert className="mx-auto h-10 w-10 text-danger" />
        <h1 className="font-serif text-2xl font-semibold text-ink">
          Access Restricted
        </h1>
        <p className="text-sm text-ink-muted">
          Your role (<code className="font-mono">{user.role}</code>) cannot access Admin Order Fulfillment.
        </p>
      </div>
    );
  }

  const tabs: Array<{ key: FilterTab; label: string; count: number }> = [
    { key: 'ALL', label: 'All Orders', count: counts.all },
    { key: 'ORGANIC', label: 'Bijjam Farms', count: counts.organic },
    { key: 'ECOPLANTIX', label: 'Ecoplantix', count: counts.ecoplantix },
    {
      key: 'READY_TO_DISPATCH',
      label: 'Ready to Dispatch',
      count: counts.readyToDispatch,
    },
    { key: 'COMPLETED', label: 'Completed', count: counts.completed },
  ];

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Console Header & Nav */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              Unified Operations
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-ink flex items-center gap-2.5">
              <Truck className="h-6 w-6 text-brand" />
              <span>Order Fulfillment &amp; Dispatch</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
            >
              Clinical &amp; Inventory
            </Link>
            <Link
              href="/admin/orders"
              className="rounded-lg border border-brand bg-brand px-4 py-2 text-xs font-medium text-brand-foreground"
            >
              Order Fulfillment
            </Link>
          </div>
        </div>

        {/* Filter Tabs & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  tab === t.key
                    ? 'border-brand bg-brand text-brand-foreground'
                    : 'border-border bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {t.label}{' '}
                <span className="ml-1 font-mono opacity-80">({t.count})</span>
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ORG- / ECO- or customer..."
              className="h-10 pl-9 text-xs"
            />
          </div>
        </div>

        {/* Orders Table */}
        {loading && orders.length === 0 ? (
          <div className="h-48 rounded-xl border border-border bg-surface animate-pulse" />
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center space-y-2">
              <PackageCheck className="mx-auto h-8 w-8 text-ink-muted" />
              <p className="font-serif text-lg text-ink">No orders found</p>
              <p className="text-xs text-ink-muted">
                Customer orders from Bijjam Farms and Ecoplantix will appear here.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3.5">Order</th>
                  <th className="px-4 py-3.5">Domain</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Items</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-surface-muted/40 transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-ink">
                        {order.orderNumber}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          order.domain === 'ORGANIC' ? 'default' : 'accent'
                        }
                      >
                        {order.domain}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-medium text-ink">
                        {order.customer.fullName}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">
                        {order.customer.phone ?? order.customer.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-muted">
                      {order.items.length} item(s)
                      {order.prescription && (
                        <span className="block font-mono text-[10px] text-brand">
                          Rx: {order.prescription.status}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="secondary">{order.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-ink">
                      {formatPaise(order.totalPaise)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        Fulfill
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <OrderFulfillmentDrawer
          order={selectedOrder}
          token={token}
          onClose={() => setSelectedOrder(null)}
          onUpdated={fetchOrders}
        />
      )}
    </div>
  );
}
