import { headers } from 'next/headers';
import Link from 'next/link';
import {
  ArrowRight,
  Droplets,
  FlaskConical,
  HeartPulse,
  Leaf,
  ShieldCheck,
  Sparkles,
  Truck,
  Wheat,
} from 'lucide-react';
import { api } from '@/lib/api';
import { parseStoreSlug, StoreSlug } from '@/lib/store';
import type { OrganicProduct } from '@/lib/types';
import { OrganicProductCard } from '@/components/organic/organic-product-card';
import { HeroSpotlightCard } from '@/components/layout/hero-spotlight-card';
import { EcoHomeSection } from '@/components/ecoplantix/eco-home-section';

export const dynamic = 'force-dynamic';

const CATEGORY_TILES = [
  { label: 'A2 Bilona Ghee', href: '/collections/a2-ghee-oils', icon: Droplets },
  { label: 'Heritage Grains', href: '/collections/heritage-grains-flours', icon: Wheat },
  { label: 'Forest Honey', href: '/collections/raw-honey-preserves', icon: Sparkles },
  { label: 'Low GI Pantry', href: '/concerns/low-gi', icon: HeartPulse },
  { label: 'Digestive Care', href: '/concerns/digestive', icon: ShieldCheck },
  { label: 'Daily Immunity', href: '/concerns/immunity', icon: FlaskConical },
  { label: 'All Harvests', href: '/collections', icon: Leaf },
  { label: 'Collective', href: '/collective', icon: Truck },
];

export default async function OrganicHomePage() {
  const headerList = await headers();
  const store: StoreSlug =
    parseStoreSlug(headerList.get('x-store-slug')) ?? 'organic';

  if (store === 'ecoplantix') {
    return <EcoHomeSection />;
  }

  let products: OrganicProduct[] = [];
  try {
    const res = await api.organic.listProducts();
    products = res.products;
  } catch {
    products = [];
  }

  const flagshipProduct =
    products.find((p) => p.id === 'org-ghee') ?? products[0];
  const featuredProducts = products.slice(0, 6);

  return (
    <div className="pb-24">
      {/* Single Above-the-Fold Split Hero (min-h-[480px]) */}
      <section className="py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:min-h-[480px]">
            {/* Left Column (6 cols) */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center rounded-full border border-border bg-surface px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                WINTER HARVEST • LAB-TESTED PURITY
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-[52px] tracking-tight text-ink leading-[1.08]">
                <strong className="font-sans font-bold">
                  Pure, stoneground pantry staples
                </strong>{' '}
                <span className="font-serif font-normal italic text-ink/90">
                  from living Indian soil.
                </span>
              </h1>

              <p className="max-w-lg text-sm sm:text-base text-ink-muted leading-relaxed">
                Small-batch A2 Bilona ghee, Khapli wheat, and raw forest honey—lab-tested and traced to partner farms.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/collections"
                  className="inline-flex h-11 items-center gap-3 rounded-full bg-brand pl-6 pr-2 text-sm font-medium text-brand-foreground hover:bg-brand-hover transition-colors"
                >
                  <span>Explore Pantry</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-foreground text-brand">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
                <Link
                  href="/concerns/low-gi"
                  className="inline-flex h-11 items-center rounded-full border border-border bg-surface px-6 text-sm font-medium text-ink hover:bg-surface-muted transition-colors"
                >
                  Shop by Health Goal
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 text-xs font-medium text-ink-muted">
                <span className="text-ink">4.9★ Verified Harvests</span>
                <span aria-hidden="true">•</span>
                <span>Free Cold-Chain Delivery ₹1,499+</span>
                <span aria-hidden="true">•</span>
                <span className="font-mono text-brand">Code: TBIF10</span>
              </div>
            </div>

            {/* Right Column (6 cols): Visual Product Spotlight Showcase */}
            <div className="lg:col-span-6">
              <HeroSpotlightCard
                mode="organic"
                imageSrc="/images/organic-hero.jpg"
                imageAlt="A2 Gir Cow Cultured Ghee and Stoneground Khapli Wheat Flour"
                batchBadge="NABL Lab Verified • Bhodani Farm"
                title={flagshipProduct?.name ?? 'A2 Gir Cow Cultured Ghee'}
                subtitle="Bilona-churned in clay pots · 300g, 500g, 1kg"
                pricePaise={flagshipProduct?.variants[0]?.pricePaise ?? 95000}
                href={`/products/${flagshipProduct?.id ?? 'org-ghee'}`}
                organicProduct={flagshipProduct}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8-Column Visual Shop by Category Grid */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium text-ink">
              Shop by Category
            </h2>
            <Link
              href="/collections"
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {CATEGORY_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.label}
                  href={tile.href}
                  className="group rounded-2xl border border-border bg-surface p-4 flex flex-col items-center text-center gap-3 hover:bg-surface-muted/70 transition-colors"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-canvas border border-border text-brand group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-ink leading-tight">
                    {tile.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured / Bestselling Products (Limited to 6) */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                Curated Pantry
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-ink">
                Best Selling Harvests
              </h2>
            </div>
            <Link
              href="/collections"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <OrganicProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Mid-Page Dedicated "Our Sourcing & Soil" Editorial Section */}
      <section className="py-12 border-t border-border bg-surface-muted/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              Our Sourcing &amp; Soil
            </p>
            <p className="text-2xl sm:text-3xl leading-[1.3] text-ink">
              <strong className="font-sans font-bold">
                Regenerative harvests and lab-verified nutrition at your table.
              </strong>{' '}
              <span className="font-serif font-normal text-ink/90">
                Bijjam Farms partners directly with Indian smallholders to stone-grind heritage grains, churn A2 Bilona ghee, and preserve living soil.
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl border border-border bg-surface divide-y sm:divide-y-0 sm:divide-x divide-border">
            <div className="flex items-center gap-3.5 p-5">
              <Truck className="h-5 w-5 text-brand shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ink">Free Shipping</p>
                <p className="text-[11px] text-ink-muted">On orders above ₹1,499</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 p-5">
              <FlaskConical className="h-5 w-5 text-brand shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ink">NABL Lab Tested</p>
                <p className="text-[11px] text-ink-muted">Batch purity verified</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 p-5">
              <Sparkles className="h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ink">10% Tier Reward</p>
                <p className="text-[11px] text-ink-muted">Orders ₹3,000+ · TBIF10</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 p-5">
              <ShieldCheck className="h-5 w-5 text-brand shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ink">15% Collective</p>
                <p className="text-[11px] text-ink-muted">Member pricing always</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
