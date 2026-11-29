'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  FileText,
  FileUp,
  FlaskConical,
  Minus,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Address, Prescription } from '@/lib/types';

interface EcoCartDrawerProps {
  open: boolean;
  onClose: () => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function EcoplantixCartDrawer({ open, onClose }: EcoCartDrawerProps) {
  const {
    token,
    ecoCartItems,
    updateEcoCartQty,
    clearEcoCart,
    openAuthModal,
    showToast,
  } = useApp();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [activeRx, setActiveRx] = useState<Prescription | null>(null);
  const [showDropzone, setShowDropzone] = useState(false);

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [submittingRx, setSubmittingRx] = useState(false);
  const [rxError, setRxError] = useState<string | null>(null);

  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [orderSuccessId, setOrderSuccessId] = useState<string | null>(null);

  const prevRxStatusRef = useRef<string | null>(null);

  const syncPrescriptions = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.ecoplantix.listMyPrescriptions(token);
      const latest = res.prescriptions[0] ?? null;
      const approved = res.prescriptions.find((p) => p.status === 'APPROVED');
      const chosen = latest?.status === 'REJECTED' ? latest : approved ?? latest;

      if (chosen) {
        const prevStatus = prevRxStatusRef.current;
        if (prevStatus === 'PENDING_REVIEW' && chosen.status === 'APPROVED') {
          showToast(
            `Your prescription #${chosen.id.slice(-6).toUpperCase()} is approved! You can now complete your order.`,
            'success'
          );
        } else if (prevStatus === 'PENDING_REVIEW' && chosen.status === 'REJECTED') {
          showToast(
            `Prescription #${chosen.id.slice(-6).toUpperCase()} was rejected. Please upload a valid prescription.`,
            'error'
          );
        }
        prevRxStatusRef.current = chosen.status;
        setActiveRx(chosen);
      }
    } catch {
      // ignore transient errors
    }
  }, [token, showToast]);

  useEffect(() => {
    if (!open || !token) return;
    void syncPrescriptions();
    void api.addresses
      .list(token, 'ECOPLANTIX')
      .then((res) => {
        setAddresses(res.addresses);
        const def = res.addresses.find((a) => a.isDefault) ?? res.addresses[0];
        if (def) setSelectedAddressId(def.id);
      })
      .catch(() => { });
  }, [open, token, syncPrescriptions]);

  // Poll & window-focus revalidate while drawer is open and Rx is PENDING_REVIEW
  useEffect(() => {
    if (!open || !token) return;

    const handleFocus = () => {
      void syncPrescriptions();
    };
    window.addEventListener('focus', handleFocus);

    const interval = setInterval(() => {
      if (activeRx?.status === 'PENDING_REVIEW') {
        void syncPrescriptions();
      }
    }, 5000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, [open, token, activeRx?.status, syncPrescriptions]);

  if (!open) return null;

  const requiresRx = ecoCartItems.some(
    (item) => item.medicine.requiresPrescription
  );
  const subtotalPaise = ecoCartItems.reduce(
    (sum, item) => sum + item.medicine.pricePaise * item.quantity,
    0
  );

  const rxApproved = !requiresRx || activeRx?.status === 'APPROVED';

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setRxError(null);
    setPendingFile(file);
    if (file.type.startsWith('image/')) {
      const dataUrl = await readFileAsDataUrl(file);
      setLocalPreviewUrl(dataUrl);
    } else {
      setLocalPreviewUrl(URL.createObjectURL(file));
    }
  }

  async function handleSubmitPrescription() {
    if (!pendingFile) return;
    if (!token) {
      openAuthModal('login');
      return;
    }
    setSubmittingRx(true);
    setRxError(null);
    try {
      const payloadUrl =
        pendingFile.type.startsWith('image/') && localPreviewUrl
          ? localPreviewUrl
          : `r2://ecoplantix-rx/${Date.now()}-${pendingFile.name.replace(/\s+/g, '-')}`;

      const { prescription } = await api.ecoplantix.uploadPrescription(
        token,
        payloadUrl
      );
      prevRxStatusRef.current = prescription.status;
      setActiveRx(prescription);
      setPendingFile(null);
      setLocalPreviewUrl(null);
      setShowDropzone(false);
      showToast(
        'Prescription submitted! Our licensed pharmacist is reviewing it. You will be notified once verified.',
        'info'
      );
    } catch (err) {
      setRxError(
        err instanceof ApiError ? err.message : 'Prescription upload failed.'
      );
    } finally {
      setSubmittingRx(false);
    }
  }

  async function handleCheckout() {
    if (!token) {
      openAuthModal('login');
      return;
    }
    if (!selectedAddressId) {
      setCheckoutError('Please select or add a shipping address.');
      return;
    }
    if (requiresRx && (!activeRx || activeRx.status !== 'APPROVED')) {
      setCheckoutError('A pharmacist-approved prescription is required.');
      return;
    }

    setCheckoutError(null);
    setCheckingOut(true);
    try {
      const { order } = await api.ecoplantix.checkout(token, {
        shippingAddressId: selectedAddressId,
        prescriptionId: requiresRx ? activeRx?.id : undefined,
        items: ecoCartItems.map((i) => ({
          medicineId: i.medicine.id,
          quantity: i.quantity,
        })),
      });
      setOrderSuccessId(order.id);
      clearEcoCart();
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
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-brand" />
            <h2 className="font-serif text-lg font-semibold text-ink">
              Ecoplantix Rx Basket
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {orderSuccessId ? (
            <div className="rounded-2xl border border-success/30 bg-surface p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
              <h3 className="font-serif text-xl font-semibold text-ink">
                FEFO Order Confirmed
              </h3>
              <p className="text-xs text-ink-muted">
                Order{' '}
                <span className="font-mono">
                  #{orderSuccessId.slice(-8).toUpperCase()}
                </span>{' '}
                allocated from earliest non-expired batches.
              </p>
              <Link
                href="/account#orders"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center rounded-full bg-brand px-5 text-xs font-medium text-brand-foreground"
              >
                View Batch Allocation
              </Link>
            </div>
          ) : ecoCartItems.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="font-serif text-lg text-ink">
                Your Rx basket is empty
              </p>
              <p className="text-xs text-ink-muted">
                Select OTC or prescription formulations from the Ecoplantix formulary.
              </p>
            </div>
          ) : (
            <>
              {/* Line Items */}
              <ul className="space-y-3">
                {ecoCartItems.map(({ medicine, quantity }) => (
                  <li
                    key={medicine.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-3.5"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-serif text-sm font-semibold text-ink">
                          {medicine.name}
                        </p>
                        {medicine.requiresPrescription && (
                          <Badge variant="danger">RX</Badge>
                        )}
                      </div>
                      <p className="font-mono text-xs text-ink-muted">
                        {formatPaise(medicine.pricePaise)} each
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateEcoCartQty(medicine.id, quantity - 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-canvas hover:bg-surface-muted cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-xs w-5 text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateEcoCartQty(medicine.id, quantity + 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-canvas hover:bg-surface-muted cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span className="font-mono text-sm font-semibold text-ink">
                        {formatPaise(medicine.pricePaise * quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateEcoCartQty(medicine.id, 0)}
                        className="text-ink-muted hover:text-danger cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Prescription Verification & Upload Section */}
              {requiresRx && (
                <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <ShieldAlert className="h-4 w-4 text-brand" />
                      <span>Prescription Verification</span>
                    </span>
                    {activeRx && !showDropzone && (
                      <button
                        type="button"
                        onClick={() => setShowDropzone(true)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:underline cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Replace</span>
                      </button>
                    )}
                  </div>

                  {/* Active Status Card (when not replacing) */}
                  {activeRx && !showDropzone && (
                    <>
                      {activeRx.status === 'PENDING_REVIEW' && (
                        <div className="rounded-xl border border-accent/40 bg-accent-soft/50 p-3.5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-ink">
                              <Clock className="h-3.5 w-3.5 text-accent" />
                              Rx #{activeRx.id.slice(-6).toUpperCase()} • Under Pharmacist Review
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-muted leading-relaxed">
                            Our licensed pharmacist is verifying your prescription. Checkout will unlock automatically once approved.
                          </p>
                          <Link
                            href="/prescriptions"
                            onClick={onClose}
                            className="inline-block text-[11px] font-medium text-brand underline"
                          >
                            Track Status in My Account →
                          </Link>
                        </div>
                      )}

                      {activeRx.status === 'REJECTED' && (
                        <div className="rounded-xl border border-danger/40 bg-danger/10 p-3.5 space-y-2.5">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-danger">
                            <XCircle className="h-4 w-4" />
                            <span>
                              Rx #{activeRx.id.slice(-6).toUpperCase()} Rejected
                            </span>
                          </div>
                          <p className="text-xs text-danger">
                            Reason:{' '}
                            {activeRx.notes ||
                              activeRx.rejectionReason ||
                              'Image unclear or missing doctor signature.'}
                          </p>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            className="w-full rounded-full"
                            onClick={() => setShowDropzone(true)}
                          >
                            Upload Valid Prescription
                          </Button>
                        </div>
                      )}

                      {activeRx.status === 'APPROVED' && (
                        <div className="rounded-xl border border-success/40 bg-success/10 p-3.5 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-success">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>
                              Rx #{activeRx.id.slice(-6).toUpperCase()} Approved by Pharmacist
                            </span>
                          </div>
                          {activeRx.notes && (
                            <p className="text-[11px] text-ink-muted">
                              Note: {activeRx.notes}
                            </p>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {/* File Dropzone + Local Preview + Explicit Submit */}
                  {(!activeRx || showDropzone) && (
                    <div className="space-y-3">
                      {!pendingFile ? (
                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-canvas p-5 text-center hover:bg-surface-muted transition-colors">
                          <FileUp className="h-5 w-5 text-brand" />
                          <span className="mt-2 text-xs font-medium text-ink">
                            Select Prescription (JPG, PNG, PDF)
                          </span>
                          <span className="mt-0.5 text-[11px] text-ink-muted">
                            Preview before submitting for review
                          </span>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            onChange={handleFileSelect}
                          />
                        </label>
                      ) : (
                        <div className="rounded-xl border border-border bg-canvas p-3 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText className="h-4 w-4 text-brand shrink-0" />
                              <span className="truncate text-xs font-medium text-ink">
                                {pendingFile.name}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setPendingFile(null);
                                setLocalPreviewUrl(null);
                              }}
                              className="text-xs text-ink-muted hover:text-danger cursor-pointer"
                            >
                              Change
                            </button>
                          </div>

                          {localPreviewUrl &&
                            pendingFile.type.startsWith('image/') && (
                              <img
                                src={localPreviewUrl}
                                alt="Prescription preview"
                                className="max-h-40 w-full rounded-lg border border-border object-contain bg-surface"
                              />
                            )}

                          <Button
                            type="button"
                            className="w-full h-10 rounded-full"
                            disabled={submittingRx}
                            onClick={handleSubmitPrescription}
                          >
                            {submittingRx
                              ? 'Submitting for Review…'
                              : 'Submit Prescription for Pharmacist Review'}
                          </Button>
                        </div>
                      )}

                      {rxError && (
                        <p className="text-xs text-danger">{rxError}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Address Selector */}
              <div className="rounded-2xl border border-border bg-surface p-4 space-y-2">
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
                {!token ? (
                  <p className="text-xs text-ink-muted">
                    Sign in to select a saved address and place your order.
                  </p>
                ) : addresses.length === 0 ? (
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
            </>
          )}
        </div>

        {/* Footer CTA with Real Pharmacy Gating */}
        {ecoCartItems.length > 0 && !orderSuccessId && (
          <div className="border-t border-border bg-surface px-5 py-4 space-y-3">
            <div className="flex justify-between text-sm font-semibold text-ink">
              <span>Total</span>
              <span className="font-mono">{formatPaise(subtotalPaise)}</span>
            </div>
            {checkoutError && (
              <p className="text-xs text-danger">{checkoutError}</p>
            )}

            {!token ? (
              <Button
                type="button"
                className="w-full h-11 rounded-full"
                onClick={() => openAuthModal('login')}
              >
                Sign In to Checkout
              </Button>
            ) : !rxApproved ? (
              <div className="space-y-2 text-center">
                <button
                  type="button"
                  disabled
                  className="w-full h-11 rounded-full border border-border bg-surface-muted text-xs font-semibold text-ink-muted cursor-not-allowed"
                >
                  Awaiting Pharmacist Approval
                </button>
                <Link
                  href="/prescriptions"
                  onClick={onClose}
                  className="inline-block text-[11px] font-medium text-brand hover:underline"
                >
                  Track Status in My Account
                </Link>
              </div>
            ) : (
              <Button
                type="button"
                className="w-full h-11 rounded-full"
                disabled={checkingOut}
                onClick={handleCheckout}
              >
                {checkingOut
                  ? 'Allocating FEFO Batches…'
                  : `Proceed to Checkout · ${formatPaise(subtotalPaise)}`}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
