'use client';

import React, { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { MembershipPlan } from '@/lib/types';

export default function CollectivePage() {
  const { token, membership, setMembership, openAuthModal } = useApp();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [subscribingId, setSubscribingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api.memberships
      .plans('ORGANIC')
      .then((res) => setPlans(res.plans))
      .catch(() => {});
  }, []);

  async function handleSubscribe(planId: string) {
    if (!token) {
      openAuthModal('login');
      return;
    }
    setError(null);
    setSubscribingId(planId);
    try {
      const { subscription } = await api.memberships.subscribe(
        token,
        planId,
        'ORGANIC'
      );
      setMembership(subscription);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Subscription failed.');
    } finally {
      setSubscribingId(null);
    }
  }

  return (
    <div className="py-12 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <Badge variant="accent">Bijjam Collective</Badge>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium text-ink leading-tight">
            15% member pricing on every organic harvest.
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Join the Bijjam Collective to unlock automatic 15% savings across A2 Bilona ghee, heritage grains, and raw forest honey—stackable with ₹1,499 free shipping.
          </p>
        </div>

        {membership && (
          <div className="rounded-2xl border border-success/30 bg-surface p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm font-semibold text-ink">
                  Active: {membership.membership.name} Plan ({membership.membership.discountPct}% OFF)
                </p>
                <p className="text-xs text-ink-muted">
                  Valid until {new Date(membership.endDate).toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>
            <Badge variant="success">Active Member</Badge>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {plans.map((plan, idx) => (
            <Card
              key={plan.id}
              className={`rounded-2xl ${idx === 1 ? 'border-brand ring-2 ring-brand/15' : ''}`}
            >
              <CardContent className="p-6 space-y-5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-medium text-ink">
                      {plan.name}
                    </h2>
                    {idx === 1 && <Badge variant="default">Popular</Badge>}
                  </div>
                  <p className="font-mono text-2xl font-semibold text-ink">
                    {formatPaise(plan.pricePaise)}
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-ink-muted">
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-brand" />
                    <span>{plan.discountPct}% off all Organic harvests</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-brand" />
                    <span>Early access to Pre-Launch batches</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-brand" />
                    <span>{plan.durationDays} days validity</span>
                  </li>
                </ul>

                <Button
                  type="button"
                  className="w-full rounded-full"
                  disabled={subscribingId === plan.id}
                  onClick={() => handleSubscribe(plan.id)}
                >
                  {subscribingId === plan.id
                    ? 'Activating…'
                    : membership
                      ? 'Extend Membership'
                      : 'Join Collective'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
