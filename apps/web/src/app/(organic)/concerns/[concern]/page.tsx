import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { parseStoreSlug, StoreSlug } from '@/lib/store';
import {
  ECO_CONCERNS,
  ORGANIC_CONCERNS,
  resolveEcoConcernBySlug,
  resolveOrganicConcernBySlug,
} from '@/lib/catalog';
import type { Medicine, OrganicProduct } from '@/lib/types';
import { OrganicProductCard } from '@/components/organic/organic-product-card';
import { MedicineCard } from '@/components/ecoplantix/medicine-card';

export const dynamic = 'force-dynamic';

export default async function ConcernCollectionPage({
  params,
}: {
  params: Promise<{ concern: string }>;
}) {
  const { concern } = await params;
  const headerList = await headers();
  const store: StoreSlug =
    parseStoreSlug(headerList.get('x-store-slug')) ?? 'organic';

  if (store === 'ecoplantix') {
    const meta = resolveEcoConcernBySlug(concern);
    if (!meta) notFound();

    let medicines: Medicine[] = [];
    try {
      const res = await api.ecoplantix.listMedicines();
      medicines = res.medicines.filter(
        (m) =>
          m.name.toLowerCase().includes(meta.keyword) ||
          m.description.toLowerCase().includes(meta.keyword)
      );
    } catch {
      medicines = [];
    }

    return (
      <div className="pb-24">
        <section className="border-b border-border bg-surface-muted/40 py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
            <nav className="flex items-center gap-2 text-xs text-ink-muted">
              <Link href="/" className="hover:text-ink">Home</Link>
              <span>/</span>
              <span>Health Goals</span>
              <span>/</span>
              <span className="text-ink font-medium">{meta.name}</span>
            </nav>

            <div className="space-y-2 max-w-2xl">
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink">
                {meta.name}
              </h1>
              <p className="text-sm text-ink-muted leading-relaxed">
                {meta.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {ECO_CONCERNS.map((c) => (
                <Link
                  key={c.slug}
                  href={`/concerns/${c.slug}`}
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                    c.slug === meta.slug
                      ? 'border-brand bg-brand text-brand-foreground'
                      : 'border-border bg-surface text-ink hover:bg-surface-muted'
                  }`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {medicines.map((med) => (
                <MedicineCard key={med.id} medicine={med} />
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  const meta = resolveOrganicConcernBySlug(concern);
  if (!meta) notFound();

  let products: OrganicProduct[] = [];
  try {
    const res = await api.organic.listProducts({ concern: meta.name });
    products = res.products;
  } catch {
    products = [];
  }

  return (
    <div className="pb-24">
      <section className="border-b border-border bg-surface-muted/40 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <nav className="flex items-center gap-2 text-xs text-ink-muted">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span>/</span>
            <span>By Concern</span>
            <span>/</span>
            <span className="text-ink font-medium">{meta.name}</span>
          </nav>

          <div className="space-y-2 max-w-2xl">
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink">
              {meta.name}
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              {meta.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {ORGANIC_CONCERNS.map((c) => (
              <Link
                key={c.slug}
                href={`/concerns/${c.slug}`}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                  c.slug === meta.slug
                    ? 'border-brand bg-brand text-brand-foreground'
                    : 'border-border bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <OrganicProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
