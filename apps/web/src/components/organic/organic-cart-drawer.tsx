'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Address, MembershipPlan } from '@/lib/types';

const DELIVERY_SLOTS = [
  'Morning (7:00 AM – 10:00 AM)',
  'Afternoon (1:00 PM – 4:00 PM)',
  'Evening (6:00 PM – 9:00 PM)',
];

interface OrganicCartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function OrganicCartDrawer({ open, onClose }: OrganicCartDrawerProps) {
  const {
    token,
    cartSummary,
    setCartSummary,
    membership,
    setMembership,
    refreshCartCount,
  } = useApp();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [subscribingId, setSubscribingId] = useState<string | null>(null);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [deliverySlot, setDeliverySlot] = useState<string>(DELIVERY_SLOTS[0]);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [orderSuccessId, setOrderSuccessId] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !token) return;
    void refreshCartCount();
    void api.memberships
      .plans('ORGANIC')
      .then((res) => setPlans(res.plans))
      .catch(() => {});
    void api.addresses
      .list(token, 'ORGANIC')
      .then((res) => {
        setAddresses(res.addresses);
        const def = res.addresses.find((a) => a.isDefault) ?? res.addresses[0];
        if (def) setSelectedAddressId(def.id);
      })
      .catch(() => {});
  }, [open, token, refreshCartCount]);

  if (!open) return null;

  const items = cartSummary?.items ?? [];
  const subtotalPaise = cartSummary?.subtotalPaise ?? 0;
  const gamification = cartSummary?.gamification;
  const overallProgressPct = Math.min(
    100,
    Math.round((subtotalPaise * 100) / 300000)
  );

  async function handleQuantity(variantId: string, nextQty: number) {
    if (!token) return;
    try {
      const updated =
        nextQty <= 0
          ? await api.organic.removeCartItem(token, variantId)
          : await api.organic.upsertCartItem(token, variantId, nextQty);
      setCartSummary(updated);
    } catch {
      // ignore
    }
  }

  async function handleSubscribePlan(membershipId: string) {
    if (!token) return;
    setSubscribingId(membershipId);
    try {
      const res = await api.memberships.subscribe(token, membershipId, 'ORGANIC');
      setMembership(res.subscription);
      await refreshCartCount();
    } finally {
      setSubscribingId(null);
    }
  }

  function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    if (code === 'TBIF10' && subtotalPaise < 300000) {
      setCouponMessage('TBIF10 requires a minimum subtotal of ₹3,000.');
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(code);
    setCouponMessage(`Coupon ${code} ready for checkout.`);
  }

  async function handleCheckout() {
    if (!token || !selectedAddressId) {
      setCheckoutError('Please select or add a shipping address in your Account.');
      return;
    }
    setCheckoutError(null);
    setCheckingOut(true);
    try {
      const { order } = await api.organic.checkout(token, {
        shippingAddressId: selectedAddressId,
        couponCode: appliedCoupon ?? undefined,
      });
      setOrderSuccessId(order.id);
      setAppliedCoupon(null);
      setCouponCode('');
      await refreshCartCount();
    } catch (err) {
      setCheckoutError(
        err instanceof ApiError ? err.message : 'Checkout failed.'
      );
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-border bg-canvas">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-brand" />
            <h2 className="font-serif text-lg font-semibold text-ink">
              Your Farm Basket
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Dual-Milestone Gamification Bar */}
        <div className="border-b border-border bg-surface-muted/70 px-5 py-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-ink">
            <span className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-brand" />
              {gamification && gamification.amountToFreeShippingPaise > 0 ? (
                <>
                  Add{' '}
                  <strong className="font-mono text-brand">
                    {formatPaise(gamification.amountToFreeShippingPaise)}
                  </strong>{' '}
                  for Free Shipping
                </>
              ) : gamification && gamification.amountToTierDiscountPaise > 0 ? (
                <>
                  Free Shipping unlocked! Add{' '}
                  <strong className="font-mono text-accent">
                    {formatPaise(gamification.amountToTierDiscountPaise)}
                  </strong>{' '}
                  for 10% OFF
                </>
              ) : (
                <span className="text-success font-semibold">
                  Free Shipping + 10% Tier Reward Unlocked!
                </span>
              )}
            </span>
          </div>

          <div className="relative h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${overallProgressPct}%` }}
            />
          </div>

          <div className="flex justify-between font-mono text-[10px] text-ink-muted">
            <span>₹0</span>
            <span>₹1,499 Free Ship</span>
            <span>₹3,000 10% OFF</span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {orderSuccessId ? (
            <div className="rounded-xl border border-success/30 bg-surface p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
              <h3 className="font-serif text-xl font-semibold text-ink">
                Harvest Order Confirmed
              </h3>
              <p className="text-xs text-ink-muted">
                Order <span className="font-mono">#{orderSuccessId.slice(-8).toUpperCase()}</span>{' '}
                scheduled for <strong>{deliverySlot}</strong>.
              </p>
              <Link
                href="/account#orders"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-brand px-5 text-xs font-medium text-brand-foreground"
              >
                View in Account
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="font-serif text-lg text-ink">Your basket is empty</p>
              <p className="text-xs text-ink-muted">
                Add stoneground flours, A2 Bilona ghee, or forest honey to begin.
              </p>
            </div>
          ) : (
            <>
              {/* Line Items */}
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3.5"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="truncate font-serif text-sm font-semibold text-ink">
                        {item.variant.product.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {item.variant.weightLabel} ·{' '}
                        <span className="font-mono text-ink">
                          {formatPaise(item.variant.pricePaise)}
                        </span>
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuantity(item.variantId, item.quantity - 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-canvas hover:bg-surface-muted cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-xs font-medium w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuantity(item.variantId, item.quantity + 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-canvas hover:bg-surface-muted cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span className="font-mono text-sm font-semibold text-ink">
                        {formatPaise(item.variant.pricePaise * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantity(item.variantId, 0)}
                        className="text-ink-muted hover:text-danger cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* 1-Click Collective Membership Upsell */}
              {!membership && plans.length > 0 && (
                <div className="rounded-xl border border-accent/40 bg-accent-soft/50 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Bijjam Collective</span>
                      </p>
                      <p className="mt-1 text-xs text-ink">
                        Save 15% instantly on this basket (~
                        <strong className="font-mono">
                          {formatPaise(Math.round(subtotalPaise * 0.15))}
                        </strong>
                        ).
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {plans.slice(1, 3).map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        disabled={subscribingId === plan.id}
                        onClick={() => handleSubscribePlan(plan.id)}
                        className="rounded-lg border border-accent/40 bg-surface px-3 py-2 text-left text-xs hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        <span className="block font-semibold text-ink">
                          {plan.name}
                        </span>
                        <span className="font-mono text-accent">
                          {subscribingId === plan.id
                            ? 'Joining…'
                            : formatPaise(plan.pricePaise)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Coupon Box */}
              <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                    <Input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Coupon code (e.g. TBIF10)"
                      className="h-10 pl-9 text-xs uppercase"
                    />
                  </div>
                  <Button type="submit" variant="outline" size="sm" className="h-10">
                    Apply
                  </Button>
                </div>
                {couponMessage && (
                  <p className="text-[11px] text-ink-muted">{couponMessage}</p>
                )}
              </form>

              {/* Delivery Slot & Address */}
              <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                    <Clock className="h-3.5 w-3.5 text-brand" />
                    <span>Delivery Slot</span>
                  </label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-canvas px-3 text-xs text-ink"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-ink">
                      Shipping Address
                    </label>
                    <Link
                      href="/account"
                      onClick={onClose}
                      className="text-[11px] font-medium text-brand hover:underline"
                    >
                      Manage
                    </Link>
                  </div>
                  {addresses.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                      No saved addresses.{' '}
                      <Link
                        href="/account"
                        onClick={onClose}
                        className="text-brand underline"
                      >
                        Add one in Account
                      </Link>
                      .
                    </p>
                  ) : (
                    <select
                      value={selectedAddressId}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border bg-canvas px-3 text-xs text-ink"
                    >
                      {addresses.map((addr) => (
                        <option key={addr.id} value={addr.id}>
                          {addr.fullName} — {addr.addressLine1}, {addr.city}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Totals & Checkout Footer */}
        {items.length > 0 && !orderSuccessId && cartSummary && (
          <div className="border-t border-border bg-surface px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-mono text-ink">
                  {formatPaise(cartSummary.subtotalPaise)}
                </span>
              </div>
              {cartSummary.memberDiscountPaise > 0 && (
                <div className="flex justify-between text-success">
                  <span>Collective Member (15%)</span>
                  <span className="font-mono">
                    -{formatPaise(cartSummary.memberDiscountPaise)}
                  </span>
                </div>
              )}
              {cartSummary.tierDiscountPaise > 0 && (
                <div className="flex justify-between text-success">
                  <span>₹3,000 Tier Reward (10%)</span>
                  <span className="font-mono">
                    -{formatPaise(cartSummary.tierDiscountPaise)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <span>Shipping</span>
                <span className="font-mono text-ink">
                  {cartSummary.shippingPaise === 0
                    ? 'FREE'
                    : formatPaise(cartSummary.shippingPaise)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-sm font-semibold text-ink">
                <span>Total</span>
                <span className="font-mono">
                  {formatPaise(cartSummary.totalPaise)}
                </span>
              </div>
            </div>

            {checkoutError && (
              <p className="text-xs text-danger">{checkoutError}</p>
            )}

            <Button
              type="button"
              className="w-full h-11"
              disabled={checkingOut || !selectedAddressId}
              onClick={handleCheckout}
            >
              {checkingOut
                ? 'Placing Harvest Order…'
                : `Place Order · ${formatPaise(cartSummary.totalPaise)}`}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
