'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Package,
  ShieldAlert,
  Truck,
  X,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { formatPaise } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { AdminOrderRecord } from '@/lib/types';

function getNextStep(
  domain: 'ORGANIC' | 'ECOPLANTIX',
  currentStatus: string
): { nextStatus: string; label: string; needsTracking?: boolean } | null {
  if (domain === 'ORGANIC') {
    switch (currentStatus) {
      case 'PENDING':
        return { nextStatus: 'CONFIRMED', label: 'Confirm Order' };
      case 'CONFIRMED':
        return { nextStatus: 'PACKED', label: 'Mark Packed' };
      case 'PACKED':
        return {
          nextStatus: 'OUT_FOR_DELIVERY',
          label: 'Dispatch Order with Tracking ID',
          needsTracking: true,
        };
      case 'OUT_FOR_DELIVERY':
        return { nextStatus: 'DELIVERED', label: 'Mark Delivered' };
      default:
        return null;
    }
  }

  switch (currentStatus) {
    case 'PENDING':
      return { nextStatus: 'CONFIRMED', label: 'Confirm Order' };
    case 'CONFIRMED':
      return { nextStatus: 'DISPENSED', label: 'Mark Dispensed (FEFO)' };
    case 'DISPENSED':
      return {
        nextStatus: 'SHIPPED',
        label: 'Dispatch Order with Tracking ID',
        needsTracking: true,
      };
    case 'SHIPPED':
      return { nextStatus: 'DELIVERED', label: 'Mark Delivered' };
    default:
      return null;
  }
}

interface OrderFulfillmentDrawerProps {
  order: AdminOrderRecord | null;
  token: string;
  onClose: () => void;
  onUpdated: () => Promise<void>;
}

export function OrderFulfillmentDrawer({
  order,
  token,
  onClose,
  onUpdated,
}: OrderFulfillmentDrawerProps) {
  const [trackingNumber, setTrackingNumber] = useState(
    order?.trackingNumber ?? ''
  );
  const [courierPartner, setCourierPartner] = useState(
    order?.courierPartner ?? ''
  );
  const [dispatchNotes, setDispatchNotes] = useState(
    order?.dispatchNotes ?? ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!order) return null;

  const nextStep = getNextStep(order.domain, order.status);
  const needsRx =
    order.domain === 'ECOPLANTIX' &&
    (Boolean(order.prescription) ||
      order.items.some((i) => i.requiresPrescription));
  const rxBlocked =
    needsRx && order.prescription?.status !== 'APPROVED';

  async function handleAdvance(targetStatus: string) {
    if (!order) return;
    setError(null);
    setSubmitting(true);
    try {
      await api.admin.updateOrderStatus(token, order.domain, order.id, {
        status: targetStatus,
        trackingNumber: trackingNumber.trim() || undefined,
        courierPartner: courierPartner.trim() || undefined,
        dispatchNotes: dispatchNotes.trim() || undefined,
      });
      await onUpdated();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not update order status.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-lg flex-col border-l border-border bg-canvas">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-surface px-6 py-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-semibold text-ink">
                {order.orderNumber}
              </span>
              <Badge
                variant={order.domain === 'ORGANIC' ? 'default' : 'accent'}
              >
                {order.domain}
              </Badge>
            </div>
            <p className="text-xs text-ink-muted">
              Placed {new Date(order.createdAt).toLocaleString('en-IN')} · Payment:{' '}
              <span className="font-mono">{order.paymentStatus}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
            aria-label="Close fulfillment drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Status & Rx Warning */}
          <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-4">
            <span className="text-xs font-medium text-ink-muted">
              Current Fulfillment Status
            </span>
            <Badge variant="secondary">{order.status}</Badge>
          </div>

          {rxBlocked && (
            <div className="rounded-xl border border-danger/30 bg-danger/10 p-4 flex items-start gap-2.5 text-xs text-danger">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Prescription Approval Required</p>
                <p className="mt-0.5">
                  Current Rx status is{' '}
                  <strong className="font-mono">
                    {order.prescription?.status ?? 'MISSING'}
                  </strong>
                  . Pharmacist approval is required before dispensing or shipping.
                </p>
              </div>
            </div>
          )}

          {/* Customer & Shipping Address */}
          <div className="rounded-xl border border-border bg-surface p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
              <MapPin className="h-4 w-4" />
              <span>Customer &amp; Delivery Address</span>
            </div>
            <p className="text-sm font-semibold text-ink">
              {order.customer.fullName}{' '}
              <span className="font-normal text-ink-muted">
                ({order.customer.email})
              </span>
            </p>
            {order.shippingAddress ? (
              <div className="text-xs text-ink-muted space-y-0.5">
                <p>
                  {order.shippingAddress.addressLine1}
                  {order.shippingAddress.addressLine2
                    ? `, ${order.shippingAddress.addressLine2}`
                    : ''}
                </p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                  {order.shippingAddress.postalCode}
                </p>
                <p className="font-mono text-ink">
                  Phone: {order.shippingAddress.phone}
                </p>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                No shipping address on file.
              </p>
            )}
            {order.deliverySlot && (
              <p className="text-xs text-brand font-medium pt-1">
                Delivery Slot: {order.deliverySlot}
              </p>
            )}
          </div>

          {/* Line Items & FEFO Batches */}
          <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
              <Package className="h-4 w-4" />
              <span>Order Items ({order.items.length})</span>
            </div>
            <ul className="divide-y divide-border/60 text-xs">
              {order.items.map((item) => (
                <li key={item.id} className="py-2.5 space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-ink">
                      {item.name}
                      {item.variantLabel ? ` (${item.variantLabel})` : ''} ×{' '}
                      {item.quantity}
                    </span>
                    <span className="font-mono font-semibold text-ink">
                      {formatPaise(item.pricePaise * item.quantity)}
                    </span>
                  </div>
                  {item.sku && (
                    <p className="font-mono text-[11px] text-ink-muted">
                      SKU: {item.sku}
                    </p>
                  )}
                  {item.batchAllocations && item.batchAllocations.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.batchAllocations.map((b, idx) => (
                        <span
                          key={idx}
                          className="rounded bg-surface-muted px-2 py-0.5 font-mono text-[10px] text-ink"
                        >
                          Batch {b.batchNumber} ({b.quantity} qty · Exp{' '}
                          {new Date(b.expiryDate).toLocaleDateString('en-IN')})
                        </span>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t border-border pt-2.5 text-sm font-semibold text-ink">
              <span>Order Total</span>
              <span className="font-mono">{formatPaise(order.totalPaise)}</span>
            </div>
          </div>

          {/* Dispatch & Tracking Metadata */}
          {nextStep && (
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
                <Truck className="h-4 w-4" />
                <span>Dispatch &amp; Tracking Details</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  placeholder="Tracking ID (e.g. DLVR-99812)"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="h-10 text-xs"
                />
                <Input
                  placeholder="Courier (e.g. BlueDart, Delhivery)"
                  value={courierPartner}
                  onChange={(e) => setCourierPartner(e.target.value)}
                  className="h-10 text-xs"
                />
              </div>
              <Input
                placeholder="Dispatch notes (optional)"
                value={dispatchNotes}
                onChange={(e) => setDispatchNotes(e.target.value)}
                className="h-10 text-xs"
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
              {error}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-border bg-surface px-6 py-4 flex items-center justify-between gap-3">
          {nextStep ? (
            <Button
              type="button"
              className="w-full h-11"
              disabled={submitting}
              onClick={() => handleAdvance(nextStep.nextStatus)}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {submitting ? 'Updating Order…' : nextStep.label}
              </span>
            </Button>
          ) : (
            <p className="w-full text-center text-xs font-medium text-ink-muted">
              Order fulfillment is {order.status}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
