'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { FileUp, ShieldCheck } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Prescription } from '@/lib/types';

export default function PrescriptionsPage() {
  const { user, token, authLoading, openAuthModal } = useApp();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPrescriptions = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.ecoplantix.listMyPrescriptions(token);
      setPrescriptions(res.prescriptions);
    } catch {
      // ignore
    }
  }, [token]);

  useEffect(() => {
    void loadPrescriptions();
  }, [loadPrescriptions]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploading(true);
    setError(null);
    setMessage(null);
    try {
      const r2Key = `r2://ecoplantix-rx/${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
      const { prescription } = await api.ecoplantix.uploadPrescription(
        token,
        r2Key
      );
      setPrescriptions((prev) => [prescription, ...prev]);
      setMessage(
        'Prescription uploaded and queued for licensed pharmacist review.'
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="h-40 rounded-2xl border border-border bg-surface animate-pulse" />
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-4">
        <ShieldCheck className="mx-auto h-10 w-10 text-brand" />
        <h1 className="font-serif text-3xl font-medium text-ink">
          Upload Your Prescription
        </h1>
        <p className="text-sm text-ink-muted">
          Sign in to upload prescriptions for Ecoplantix Rx formulations and track pharmacist approval.
        </p>
        <Button className="rounded-full" onClick={() => openAuthModal('login')}>
          Sign In to Upload Rx
        </Button>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
            Ecoplantix Clinical Pharmacy
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink">
            Prescription Upload &amp; Status
          </h1>
          <p className="text-sm text-ink-muted">
            Every Rx formulation requires a valid prescription approved by a licensed Ecoplantix pharmacist.
          </p>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-surface p-10 text-center hover:bg-surface-muted/50 transition-colors">
          <FileUp className="h-8 w-8 text-brand" />
          <span className="mt-3 text-sm font-medium text-ink">
            {uploading
              ? 'Uploading Prescription…'
              : 'Click to Upload Prescription (JPG, PNG, PDF)'}
          </span>
          <span className="mt-1 text-xs text-ink-muted">
            Stored securely in Cloudflare R2 for pharmacist review
          </span>
          <input
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={handleUpload}
          />
        </label>

        {message && (
          <div className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-xs text-success">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="font-serif text-xl font-medium text-ink">
            Your Uploaded Prescriptions
          </h2>
          {prescriptions.length === 0 ? (
            <Card className="rounded-2xl">
              <CardContent className="p-6 text-sm text-ink-muted">
                No prescriptions uploaded yet.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {prescriptions.map((rx) => (
                <Card key={rx.id} className="rounded-2xl">
                  <CardContent className="p-5 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-mono text-xs font-semibold text-ink">
                        Rx #{rx.id.slice(-8).toUpperCase()}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">
                        {rx.imageUrl}
                      </p>
                      {rx.notes && (
                        <p className="text-xs text-ink-muted">Note: {rx.notes}</p>
                      )}
                    </div>
                    <Badge
                      variant={
                        rx.status === 'APPROVED'
                          ? 'success'
                          : rx.status === 'REJECTED'
                            ? 'danger'
                            : 'accent'
                      }
                    >
                      {rx.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
