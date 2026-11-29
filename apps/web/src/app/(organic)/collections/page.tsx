import { Suspense } from 'react';
import { headers } from 'next/headers';
import Link from 'next/link';
import { api } from '@/lib/api';
import { parseStoreSlug, StoreSlug } from '@/lib/store';
import {
  resolveOrganicCategoryBySlug,
  resolveOrganicConcernBySlug,
} from '@/lib/catalog';
import type { Medicine, OrganicProduct } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { CollectionsFilterBar } from '@/components/collections/collections-filter-bar';
import { OrganicProductCard } from '@/components/organic/organic-product-card';
import { MedicineCard } from '@/components/ecoplantix/medicine-card';

export const dynamic = 'force-dynamic';

interface CollectionsPageProps {
  searchParams: Promise<{
    category?: string;
    concern?: string;
    status?: string;
    sort?: string;
    q?: string;
  }>;
}

export default async function CollectionsPage({
  searchParams,
}: CollectionsPageProps) {
  const headerList = await headers();
  const store: StoreSlug =
    parseStoreSlug(headerList.get('x-store-slug')) ?? 'organic';
  const params = await searchParams;

  const q = params.q?.trim().toLowerCase();
  const statusFilter =
    params.status === 'IN_STOCK' || params.status === 'PRE_LAUNCH'
      ? params.status
      : undefined;
  const sort = params.sort ?? 'newest';

  if (store === 'ecoplantix') {
    let medicines: Medicine[] = [];
    try {
      const requiresPrescription =
        params.category === 'rx-formulations'
          ? true
          : params.category === 'otc-botanicals'
            ? false
            : undefined;
      const res = await api.ecoplantix.listMedicines({ requiresPrescription });
      medicines = res.medicines;
    } catch {
      medicines = [];
    }

    if (statusFilter) {
      medicines = medicines.filter((m) => m.stockStatus === statusFilter);
    }
    if (q) {
      medicines = medicines.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q)
      );
    }
    if (sort === 'price_asc') {
      medicines = [...medicines].sort((a, b) => a.pricePaise - b.pricePaise);
    } else if (sort === 'price_desc') {
      medicines = [...medicines].sort((a, b) => b.pricePaise - a.pricePaise);
    }

    return (
      <div className="pb-24">
        <section className="border-b border-border bg-surface-muted/40 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              Ecoplantix Formulary
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink">
              All Clinical &amp; OTC Formulations
            </h1>
            <p className="max-w-2xl text-sm text-ink-muted">
              Filter by OTC or Prescription status, stock availability, or search by active botanical.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<div className="h-16 bg-surface-muted animate-pulse" />}>
            <CollectionsFilterBar
              store={store}
              totalCount={medicines.length}
              activeCategory={params.category}
              activeStatus={statusFilter}
              activeSort={sort}
              activeQuery={params.q}
            />
          </Suspense>

          <div className="pt-8">
            {medicines.length === 0 ? (
              <Card className="rounded-2xl">
                <CardContent className="p-12 text-center space-y-3">
                  <p className="font-serif text-xl text-ink">
                    No formulations match your filters
                  </p>
                  <Link
                    href="/collections"
                    className="inline-flex h-10 items-center rounded-full border border-border bg-surface px-5 text-xs font-medium text-ink hover:bg-surface-muted"
                  >
                    Reset Filters
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {medicines.map((med) => (
                  <MedicineCard key={med.id} medicine={med} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  let products: OrganicProduct[] = [];
  try {
    const resolvedCat = params.category
      ? resolveOrganicCategoryBySlug(params.category)?.name ?? params.category
      : undefined;
    const resolvedCon = params.concern
      ? resolveOrganicConcernBySlug(params.concern)?.name ?? params.concern
      : undefined;

    const res = await api.organic.listProducts({
      category: resolvedCat,
      concern: resolvedCon,
    });
    products = res.products;
  } catch {
    products = [];
  }

  if (statusFilter) {
    products = products.filter((p) => p.stockStatus === statusFilter);
  }
  if (q) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q) ||
        p.concernTags.some((t) => t.toLowerCase().includes(q))
    );
  }
  if (sort === 'price_asc') {
    products = [...products].sort(
      (a, b) => (a.variants[0]?.pricePaise ?? 0) - (b.variants[0]?.pricePaise ?? 0)
    );
  } else if (sort === 'price_desc') {
    products = [...products].sort(
      (a, b) => (b.variants[0]?.pricePaise ?? 0) - (a.variants[0]?.pricePaise ?? 0)
    );
  }

  return (
    <div className="pb-24">
      <section className="border-b border-border bg-surface-muted/40 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            Bijjam Farms Pantry
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink">
            All Regenerative Harvests
          </h1>
          <p className="max-w-2xl text-sm text-ink-muted">
            Explore cultured A2 Bilona ghee, stoneground heritage grains, and raw wild forest honey.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="h-16 bg-surface-muted animate-pulse" />}>
          <CollectionsFilterBar
            store={store}
            totalCount={products.length}
            activeCategory={params.category}
            activeConcern={params.concern}
            activeStatus={statusFilter}
            activeSort={sort}
            activeQuery={params.q}
          />
        </Suspense>

        <div className="pt-8">
          {products.length === 0 ? (
            <Card className="rounded-2xl">
              <CardContent className="p-12 text-center space-y-3">
                <p className="font-serif text-xl text-ink">
                  No harvests match your filters
                </p>
                <Link
                  href="/collections"
                  className="inline-flex h-10 items-center rounded-full border border-border bg-surface px-5 text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  Reset Filters
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <OrganicProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
