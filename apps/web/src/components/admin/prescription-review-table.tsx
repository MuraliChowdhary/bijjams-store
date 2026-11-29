'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  Pencil,
  X,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { PrescriptionWithUser } from '@/lib/types';

type RxTab = 'ALL' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';

interface PrescriptionReviewTableProps {
  prescriptions: PrescriptionWithUser[];
  onReview: (
    id: string,
    status: 'APPROVED' | 'REJECTED',
    notes?: string
  ) => Promise<void>;
}

export function PrescriptionReviewTable({
  prescriptions,
  onReview,
}: PrescriptionReviewTableProps) {
  const [tab, setTab] = useState<RxTab>('ALL');
  const [previewRx, setPreviewRx] = useState<PrescriptionWithUser | null>(null);
  const [rejectRx, setRejectRx] = useState<PrescriptionWithUser | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [editRx, setEditRx] = useState<PrescriptionWithUser | null>(null);
  const [editStatus, setEditStatus] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [editNotes, setEditNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const counts = {
    all: prescriptions.length,
    pending: prescriptions.filter((p) => p.status === 'PENDING_REVIEW').length,
    approved: prescriptions.filter((p) => p.status === 'APPROVED').length,
    rejected: prescriptions.filter((p) => p.status === 'REJECTED').length,
  };

  const filtered =
    tab === 'ALL'
      ? prescriptions
      : prescriptions.filter((p) => p.status === tab);

  function openEditModal(rx: PrescriptionWithUser) {
    setEditRx(rx);
    setEditStatus(rx.status === 'REJECTED' ? 'REJECTED' : 'APPROVED');
    setEditNotes(rx.notes ?? '');
  }

  async function handleConfirmReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectRx || !rejectReason.trim()) return;
    setSubmitting(true);
    try {
      await onReview(rejectRx.id, 'REJECTED', rejectReason.trim());
      setRejectRx(null);
      setRejectReason('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editRx) return;
    setSubmitting(true);
    try {
      await onReview(editRx.id, editStatus, editNotes.trim() || undefined);
      setEditRx(null);
    } finally {
      setSubmitting(false);
    }
  }

  const tabs: Array<{ key: RxTab; label: string; count: number }> = [
    { key: 'ALL', label: 'All', count: counts.all },
    { key: 'PENDING_REVIEW', label: 'Pending Review', count: counts.pending },
    { key: 'APPROVED', label: 'Approved', count: counts.approved },
    { key: 'REJECTED', label: 'Rejected', count: counts.rejected },
  ];

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              tab === t.key
                ? 'border-brand bg-brand text-brand-foreground'
                : 'border-border bg-surface text-ink hover:bg-surface-muted'
            }`}
          >
            {t.label} <span className="font-mono opacity-80">({t.count})</span>
          </button>
        ))}
      </div>

      {/* Data Table */}
      {filtered.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent className="p-8 text-center text-sm text-ink-muted">
            No prescriptions in this view.
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3.5">Rx ID &amp; Submitted</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Document</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Clinical Notes / Reason</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((rx) => (
                <tr
                  key={rx.id}
                  className="hover:bg-surface-muted/40 transition-colors"
                >
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-semibold text-ink">
                      Rx #{rx.id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {new Date(rx.createdAt).toLocaleString('en-IN')}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-medium text-ink">
                      {rx.user?.fullName ?? 'Patient'}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {rx.user?.email ?? rx.userId}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setPreviewRx(rx)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-3 py-1 text-xs font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-brand" />
                      <span>View Rx</span>
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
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
                  </td>
                  <td className="px-4 py-3.5 max-w-xs">
                    <p className="text-xs text-ink-muted line-clamp-2">
                      {rx.notes || '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {rx.status === 'PENDING_REVIEW' ? (
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() => onReview(rx.id, 'APPROVED')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() => {
                            setRejectRx(rx);
                            setRejectReason('');
                          }}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-full px-3 text-xs"
                        onClick={() => openEditModal(rx)}
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Document Lightbox Modal */}
      {previewRx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="font-mono text-xs font-semibold text-ink">
                  Rx #{previewRx.id.slice(-8).toUpperCase()}
                </p>
                <p className="text-xs text-ink-muted">
                  {previewRx.user?.fullName ?? 'Patient'} ·{' '}
                  {previewRx.user?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewRx(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {previewRx.imageUrl.startsWith('data:image/') ||
            previewRx.imageUrl.startsWith('http') ? (
              <img
                src={previewRx.imageUrl}
                alt="Uploaded prescription document"
                className="max-h-96 w-full rounded-xl border border-border bg-canvas object-contain"
              />
            ) : (
              <div className="rounded-xl border border-border bg-canvas p-8 text-center space-y-2">
                <FileText className="mx-auto h-10 w-10 text-brand" />
                <p className="text-sm font-medium text-ink">
                  Prescription Document Stored in Cloudflare R2
                </p>
                <p className="font-mono text-xs text-ink-muted break-all">
                  {previewRx.imageUrl}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectRx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmReject}
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-ink">
                Reject Rx #{rejectRx.id.slice(-8).toUpperCase()}
              </h3>
              <button
                type="button"
                onClick={() => setRejectRx(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-ink-muted">
              Provide a clear customer-facing reason so the patient knows what to re-upload.
            </p>
            <Input
              required
              autoFocus
              placeholder="e.g. Blurry image / Doctor signature missing"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => setRejectRx(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                size="sm"
                className="rounded-full"
                disabled={submitting || !rejectReason.trim()}
              >
                {submitting ? 'Rejecting…' : 'Confirm Rejection'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Post-Approval / Post-Rejection Edit Modal */}
      {editRx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmEdit}
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-semibold text-ink">
                  Edit Rx #{editRx.id.slice(-8).toUpperCase()}
                </h3>
                <p className="text-[11px] text-ink-muted">
                  Submitted {new Date(editRx.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditRx(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink">
                Verification Status
              </label>
              <select
                value={editStatus}
                onChange={(e) =>
                  setEditStatus(e.target.value as 'APPROVED' | 'REJECTED')
                }
                className="h-10 w-full rounded-lg border border-border bg-canvas px-3 text-xs text-ink"
              >
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink">
                Clinical Notes / Follow-Up Reason
              </label>
              <Input
                placeholder="Clinical dosage note or rejection reason"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => setEditRx(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-full"
                disabled={submitting}
              >
                {submitting ? 'Saving…' : 'Save Review Update'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
