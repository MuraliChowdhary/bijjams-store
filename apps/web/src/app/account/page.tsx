'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  FileText,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { Address } from '@/lib/types';

export default function AccountPage() {
  const {
    store,
    user,
    token,
    membership,
    authLoading,
    logout,
    openAuthModal,
    domain,
    activeOrderCount,
    favoriteCount,
  } = useApp();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [savingAddress, setSavingAddress] = useState(false);
  const [form, setForm] = useState({
    type: 'SHIPPING' as 'SHIPPING' | 'BILLING',
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: true,
  });

  const loadAccountData = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const addrRes = await api.addresses.list(token, domain);
      setAddresses(addrRes.addresses);
    } finally {
      setLoadingData(false);
    }
  }, [token, domain]);

  useEffect(() => {
    if (token) {
      void loadAccountData();
    }
  }, [token, loadAccountData]);

  async function handleCreateAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setAddressError(null);
    setSavingAddress(true);
    try {
      const { address } = await api.addresses.create(
        token,
        {
          ...form,
          addressLine2: form.addressLine2 || undefined,
        },
        domain
      );
      setAddresses((prev) => [address, ...prev]);
      setShowAddressForm(false);
      setForm({
        type: 'SHIPPING',
        fullName: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false,
      });
    } catch (err) {
      setAddressError(
        err instanceof ApiError ? err.message : 'Could not save address.'
      );
    } finally {
      setSavingAddress(false);
    }
  }

  async function handleDeleteAddress(id: string) {
    if (!token) return;
    try {
      await api.addresses.remove(token, id, domain);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch {
      // ignore
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-40 rounded-2xl border border-border bg-surface animate-pulse" />
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-brand">
          <UserIcon className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-ink">
          Sign in to your Unified Account
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          Manage your profile, saved delivery addresses, Collective Membership, and uploaded prescriptions.
        </p>
        <Button className="rounded-full" onClick={() => openAuthModal('login')}>
          Sign In / Register
        </Button>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
              Unified Account
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
              {user.fullName}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">{user.role}</Badge>
            <Button variant="outline" size="sm" className="rounded-full" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Quick Links: Orders, Favorites, and (Ecoplantix only) Prescriptions */}
        <div
          className={`grid grid-cols-1 gap-4 ${
            store === 'ecoplantix' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          }`}
        >
          <Link
            href="/orders"
            className="group rounded-2xl border border-border bg-surface p-5 flex items-center justify-between hover:bg-surface-muted/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-brand">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">My Orders</p>
                <p className="text-xs text-ink-muted">
                  {activeOrderCount > 0
                    ? `${activeOrderCount} active / in-transit`
                    : 'Track harvests & Rx dispatches'}
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/favorites"
            className="group rounded-2xl border border-border bg-surface p-5 flex items-center justify-between hover:bg-surface-muted/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-accent">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">Saved Favorites</p>
                <p className="text-xs text-ink-muted">
                  {favoriteCount} saved item(s)
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted group-hover:translate-x-0.5 transition-transform" />
          </Link>

          {store === 'ecoplantix' && (
            <Link
              href="/account/prescriptions"
              className="group rounded-2xl border border-border bg-surface p-5 flex items-center justify-between hover:bg-surface-muted/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-brand">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Prescriptions</p>
                  <p className="text-xs text-ink-muted">
                    Upload &amp; track Rx approval
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-ink-muted group-hover:translate-x-0.5 transition-transform" />
            </Link>
          )}
        </div>

        {/* Profile & Membership */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="rounded-2xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-ink">
                  Profile &amp; SSO
                </h2>
                <Badge variant="success">Active</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between py-1.5 border-b border-border/60">
                <span className="text-ink-muted">Full Name</span>
                <span className="font-medium text-ink">{user.fullName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/60">
                <span className="text-ink-muted">Email</span>
                <span className="font-medium text-ink">{user.email}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-ink-muted">Access Role</span>
                <span className="font-mono text-xs text-ink">{user.role}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-ink flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <span>Bijjam Collective</span>
                </h2>
                <Badge variant={membership ? 'default' : 'outline'}>
                  {membership ? 'Member' : 'Standard'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-ink-muted space-y-3">
              {membership ? (
                <>
                  <p className="text-ink font-medium">
                    {membership.membership.name} Plan ({membership.membership.discountPct}% OFF Organic)
                  </p>
                  <p className="text-xs">
                    Valid until{' '}
                    <span className="font-mono">
                      {new Date(membership.endDate).toLocaleDateString('en-IN')}
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Join Bijjam Collective (from ₹149) for automatic 15% member pricing on all Organic harvests.
                  </p>
                  <Link
                    href="/collective"
                    className="inline-flex text-xs font-medium text-brand hover:underline"
                  >
                    Explore Membership Plans →
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Addresses */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-ink flex items-center gap-2">
              <MapPin className="h-5 w-5 text-brand" />
              <span>Saved Addresses</span>
            </h2>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => setShowAddressForm((v) => !v)}
            >
              <Plus className="h-4 w-4" />
              <span>{showAddressForm ? 'Cancel' : 'Add Address'}</span>
            </Button>
          </div>

          {showAddressForm && (
            <Card className="rounded-2xl">
              <CardContent className="p-6">
                <form
                  onSubmit={handleCreateAddress}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  <Input
                    required
                    placeholder="Recipient Full Name"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                  <Input
                    required
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                  <Input
                    required
                    className="sm:col-span-2"
                    placeholder="Address Line 1"
                    value={form.addressLine1}
                    onChange={(e) =>
                      setForm({ ...form, addressLine1: e.target.value })
                    }
                  />
                  <Input
                    className="sm:col-span-2"
                    placeholder="Address Line 2 (Optional)"
                    value={form.addressLine2}
                    onChange={(e) =>
                      setForm({ ...form, addressLine2: e.target.value })
                    }
                  />
                  <Input
                    required
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                  <Input
                    required
                    placeholder="State"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                  />
                  <Input
                    required
                    placeholder="Postal Code"
                    value={form.postalCode}
                    onChange={(e) =>
                      setForm({ ...form, postalCode: e.target.value })
                    }
                  />
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as 'SHIPPING' | 'BILLING',
                      })
                    }
                    className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-ink"
                  >
                    <option value="SHIPPING">Shipping</option>
                    <option value="BILLING">Billing</option>
                  </select>

                  {addressError && (
                    <p className="sm:col-span-2 text-xs text-danger">
                      {addressError}
                    </p>
                  )}

                  <div className="sm:col-span-2 flex justify-end">
                    <Button type="submit" className="rounded-full" disabled={savingAddress}>
                      {savingAddress ? 'Saving…' : 'Save Address'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {loadingData && addresses.length === 0 ? (
            <div className="h-24 rounded-2xl border border-border bg-surface animate-pulse" />
          ) : addresses.length === 0 ? (
            <Card className="rounded-2xl">
              <CardContent className="p-6 text-sm text-ink-muted">
                No saved addresses yet. Add a shipping address for faster checkout.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {addresses.map((addr) => (
                <Card key={addr.id} className="rounded-2xl">
                  <CardContent className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink">
                          {addr.fullName}
                        </span>
                        <Badge variant="outline">{addr.type}</Badge>
                        {addr.isDefault && <Badge variant="accent">Default</Badge>}
                      </div>
                      <p className="text-ink-muted">
                        {addr.addressLine1}
                        {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                      </p>
                      <p className="text-ink-muted">
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="font-mono text-xs text-ink-muted">
                        {addr.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="rounded-lg p-2 text-ink-muted hover:bg-surface-muted hover:text-danger transition-colors cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
