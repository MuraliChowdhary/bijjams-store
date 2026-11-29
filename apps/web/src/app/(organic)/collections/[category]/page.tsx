import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { parseStoreSlug, StoreSlug } from '@/lib/store';
import {
  ECO_CATEGORIES,
  ORGANIC_CATEGORIES,
  resolveEcoCategoryBySlug,
  resolveOrganicCategoryBySlug,
} from '@/lib/catalog';
import type { Medicine, OrganicProduct } from '@/lib/types';
import { OrganicProductCard } from '@/components/organic/organic-product-card';
import { MedicineCard } from '@/components/ecoplantix/medicine-card';

export const dynamic = 'force-dynamic';

export default async function CategoryCollectionPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const headerList = await headers();
  const store: StoreSlug =
    parseStoreSlug(headerList.get('x-store-slug')) ?? 'organic';

  if (store === 'ecoplantix') {
    const meta = resolveEcoCategoryBySlug(category);
    if (!meta) notFound();

    let medicines: Medicine[] = [];
    try {
      const res = await api.ecoplantix.listMedicines({
        requiresPrescription: meta.slug === 'rx-formulations',
      });
      medicines = res.medicines;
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
              <Link href="/collections" className="hover:text-ink">Formulary</Link>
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
              <Link
                href="/collections"
                className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
              >
                All Formulations
              </Link>
              {ECO_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/collections/${cat.slug}`}
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                    cat.slug === meta.slug
                      ? 'border-brand bg-brand text-brand-foreground'
                      : 'border-border bg-surface text-ink hover:bg-surface-muted'
                  }`}
                >
                  {cat.name}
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

  const meta = resolveOrganicCategoryBySlug(category);
  if (!meta) notFound();

  let products: OrganicProduct[] = [];
  try {
    const res = await api.organic.listProducts({ category: meta.name });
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
            <Link href="/collections" className="hover:text-ink">Collections</Link>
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
            <Link
              href="/collections"
              className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
            >
              All Harvests
            </Link>
            {ORGANIC_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/collections/${cat.slug}`}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                  cat.slug === meta.slug
                    ? 'border-brand bg-brand text-brand-foreground'
                    : 'border-border bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {cat.name}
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
