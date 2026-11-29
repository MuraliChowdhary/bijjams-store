'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ClipboardCheck,
  PackagePlus,
  ShieldAlert,
  ToggleLeft,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PrescriptionReviewTable } from '@/components/admin/prescription-review-table';
import type {
  Medicine,
  OrganicProduct,
  PrescriptionWithUser,
  StockStatus,
} from '@/lib/types';

export default function AdminPharmacistConsolePage() {
  const { user, token, authLoading, openAuthModal } = useApp();

  const [prescriptions, setPrescriptions] = useState<PrescriptionWithUser[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [organicProducts, setOrganicProducts] = useState<OrganicProduct[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [batchForm, setBatchForm] = useState({
    medicineId: '',
    batchNumber: '',
    mfdDate: '2026-10-01',
    expiryDate: '2027-10-01',
    stockQuantity: '50',
  });
  const [addingBatch, setAddingBatch] = useState(false);

  const isAuthorized =
    user && (user.role === 'ADMIN' || user.role === 'PHARMACIST');
  const isAdmin = user?.role === 'ADMIN';

  const loadConsoleData = useCallback(async () => {
    if (!token || !isAuthorized) return;
    try {
      const [rxRes, medRes, orgRes] = await Promise.all([
        api.ecoplantix.listReviewQueue(token).catch(() => ({ prescriptions: [] })),
        api.ecoplantix.listMedicines().catch(() => ({ medicines: [] })),
        api.organic.listProducts().catch(() => ({ products: [] })),
      ]);
      setPrescriptions(rxRes.prescriptions);
      setMedicines(medRes.medicines);
      setOrganicProducts(orgRes.products);
      if (medRes.medicines.length > 0 && !batchForm.medicineId) {
        setBatchForm((prev) => ({
          ...prev,
          medicineId: medRes.medicines[0].id,
        }));
      }
    } catch {
      // ignore
    }
  }, [token, isAuthorized, batchForm.medicineId]);

  useEffect(() => {
    void loadConsoleData();
  }, [loadConsoleData]);

  async function handleReviewRx(
    id: string,
    status: 'APPROVED' | 'REJECTED',
    notes?: string
  ) {
    if (!token) return;
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const { prescription } = await api.ecoplantix.reviewPrescription(token, id, {
        status,
        notes,
      });
      setPrescriptions((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...prescription } : p))
      );
      setStatusMessage(`Prescription #${id.slice(-6).toUpperCase()} marked ${status}.`);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Review failed.');
    }
  }

  async function handleToggleMedicineStatus(id: string, nextStatus: StockStatus) {
    if (!token) return;
    setErrorMessage(null);
    try {
      const { medicine } = await api.ecoplantix.updateStockStatus(
        token,
        id,
        nextStatus
      );
      setMedicines((prev) => prev.map((m) => (m.id === id ? medicine : m)));
      setStatusMessage(`${medicine.name} updated to ${nextStatus}.`);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Update failed.');
    }
  }

  async function handleToggleOrganicStatus(id: string, nextStatus: StockStatus) {
    if (!token) return;
    setErrorMessage(null);
    try {
      const { product } = await api.organic.updateStockStatus(
        token,
        id,
        nextStatus
      );
      setOrganicProducts((prev) => prev.map((p) => (p.id === id ? product : p)));
      setStatusMessage(`${product.name} updated to ${nextStatus}.`);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Update failed.');
    }
  }

  async function handleAddBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !batchForm.medicineId) return;
    setAddingBatch(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await api.ecoplantix.addBatch(token, batchForm.medicineId, {
        batchNumber: batchForm.batchNumber,
        mfdDate: batchForm.mfdDate,
        expiryDate: batchForm.expiryDate,
        stockQuantity: Number(batchForm.stockQuantity),
      });
      setStatusMessage(
        `Added FEFO batch ${batchForm.batchNumber} (${batchForm.stockQuantity} units).`
      );
      setBatchForm((prev) => ({ ...prev, batchNumber: '' }));
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Batch creation failed.');
    } finally {
      setAddingBatch(false);
    }
  }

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
          Pharmacist &amp; Admin Console
        </h1>
        <p className="text-sm text-ink-muted">
          Sign in with an ADMIN or PHARMACIST account to review prescriptions and manage FEFO batch inventory.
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
          Your account role (<code className="font-mono">{user.role}</code>) does not have permission to access the Pharmacist &amp; Admin Console.
        </p>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              Operations &amp; Clinical Governance
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
              Pharmacist &amp; Admin Console
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="rounded-lg border border-brand bg-brand px-4 py-2 text-xs font-medium text-brand-foreground"
            >
              Clinical &amp; Inventory
            </Link>
            <Link
              href="/admin/orders"
              className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
            >
              Order Fulfillment
            </Link>
            <Badge variant="default">Role: {user.role}</Badge>
          </div>
        </div>

        {statusMessage && (
          <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-xs font-medium text-success">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-medium text-danger">
            {errorMessage}
          </div>
        )}

        {/* Pharmacist Prescription Queue */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-ink flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-brand" />
            <span>Prescription Review Queue</span>
          </h2>

          <PrescriptionReviewTable
            prescriptions={prescriptions}
            onReview={handleReviewRx}
          />
        </section>

        {/* Admin-Only Inventory & Pre-Launch Controls */}
        {isAdmin && (
          <>
            {/* Add FEFO MedicineBatch */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-ink flex items-center gap-2">
                <PackagePlus className="h-5 w-5 text-brand" />
                <span>Add FEFO Medicine Batch</span>
              </h2>
              <Card>
                <CardContent className="p-6">
                  <form
                    onSubmit={handleAddBatch}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
                  >
                    <select
                      value={batchForm.medicineId}
                      onChange={(e) =>
                        setBatchForm({ ...batchForm, medicineId: e.target.value })
                      }
                      className="h-11 rounded-lg border border-border bg-surface px-3 text-xs text-ink lg:col-span-2"
                    >
                      {medicines.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                    <Input
                      required
                      placeholder="Batch # (e.g. ASH-2026-B1)"
                      value={batchForm.batchNumber}
                      onChange={(e) =>
                        setBatchForm({ ...batchForm, batchNumber: e.target.value })
                      }
                    />
                    <Input
                      required
                      type="date"
                      value={batchForm.expiryDate}
                      onChange={(e) =>
                        setBatchForm({ ...batchForm, expiryDate: e.target.value })
                      }
                      title="Expiry Date"
                    />
                    <Input
                      required
                      type="number"
                      min={1}
                      placeholder="Qty"
                      value={batchForm.stockQuantity}
                      onChange={(e) =>
                        setBatchForm({
                          ...batchForm,
                          stockQuantity: e.target.value,
                        })
                      }
                    />
                    <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
                      <Button type="submit" disabled={addingBatch}>
                        {addingBatch ? 'Adding Batch…' : 'Add FEFO Batch'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </section>

            {/* Stock Status / Pre-Launch Toggles */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-ink flex items-center gap-2">
                <ToggleLeft className="h-5 w-5 text-brand" />
                <span>Stock Status &amp; Pre-Launch Controls</span>
              </h2>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <h3 className="font-serif text-lg font-semibold text-ink">
                      Ecoplantix Medicines
                    </h3>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {medicines.map((med) => (
                      <div
                        key={med.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-canvas p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {med.name}
                          </p>
                          <p className="font-mono text-[11px] text-ink-muted">
                            {med.stockStatus}
                          </p>
                        </div>
                        <select
                          value={med.stockStatus}
                          onChange={(e) =>
                            handleToggleMedicineStatus(
                              med.id,
                              e.target.value as StockStatus
                            )
                          }
                          className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs text-ink"
                        >
                          <option value="IN_STOCK">IN_STOCK</option>
                          <option value="PRE_LAUNCH">PRE_LAUNCH</option>
                          <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                        </select>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <h3 className="font-serif text-lg font-semibold text-ink">
                      Bijjam Farms Organic Products
                    </h3>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {organicProducts.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-canvas p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {prod.name}
                          </p>
                          <p className="font-mono text-[11px] text-ink-muted">
                            {prod.stockStatus}
                          </p>
                        </div>
                        <select
                          value={prod.stockStatus}
                          onChange={(e) =>
                            handleToggleOrganicStatus(
                              prod.id,
                              e.target.value as StockStatus
                            )
                          }
                          className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs text-ink"
                        >
                          <option value="IN_STOCK">IN_STOCK</option>
                          <option value="PRE_LAUNCH">PRE_LAUNCH</option>
                          <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                        </select>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
