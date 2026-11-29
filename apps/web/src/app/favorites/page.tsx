'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FlaskConical, Heart, Leaf, ShoppingBag, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPaise } from '@/lib/utils';
import { useApp } from '@/components/providers/app-providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Medicine, OrganicProduct } from '@/lib/types';

export default function FavoritesPage() {
  const {
    user,
    token,
    authLoading,
    openAuthModal,
    domain,
    toggleFavorite,
    addToOrganicCart,
    addToEcoCart,
    switchStore,
  } = useApp();

  const [organicProducts, setOrganicProducts] = useState<OrganicProduct[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(false);

  const loadFavorites = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await api.favorites.list(token, domain);
      setOrganicProducts(res.organicProducts);
      setMedicines(res.medicines);
    } finally {
      setLoading(false);
    }
  }, [token, domain]);

  useEffect(() => {
    if (token) void loadFavorites();
  }, [token, loadFavorites]);

  async function handleRemove(itemId: string, itemDomain: 'ORGANIC' | 'ECOPLANTIX') {
    await toggleFavorite(itemId, itemDomain);
    if (itemDomain === 'ORGANIC') {
      setOrganicProducts((prev) => prev.filter((p) => p.id !== itemId));
    } else {
      setMedicines((prev) => prev.filter((m) => m.id !== itemId));
    }
  }

  async function handleMoveOrganicToCart(product: OrganicProduct) {
    const firstVariant = product.variants[0];
    if (!firstVariant) return;
    switchStore('organic');
    await addToOrganicCart(firstVariant.id, 1);
  }

  function handleMoveEcoToCart(medicine: Medicine) {
    switchStore('ecoplantix');
    addToEcoCart(medicine, 1);
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-44 rounded-2xl border border-border bg-surface animate-pulse" />
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-4">
        <Heart className="mx-auto h-10 w-10 text-[#D97757]" />
        <h1 className="font-serif text-3xl font-medium text-ink">
          Saved Favorites
        </h1>
        <p className="text-sm text-ink-muted">
          Sign in to view your saved Bijjam Farms harvests and Ecoplantix formulations.
        </p>
        <Button className="rounded-full" onClick={() => openAuthModal('login')}>
          Sign In to View Favorites
        </Button>
      </div>
    );
  }

  const totalSaved = organicProducts.length + medicines.length;

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              Unified Wishlist
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-ink">
              Saved Favorites ({totalSaved})
            </h1>
          </div>
          <Link
            href="/collections"
            className="text-xs font-medium text-brand hover:underline"
          >
            Browse Collections →
          </Link>
        </div>

        {loading && totalSaved === 0 ? (
          <div className="h-40 rounded-2xl border border-border bg-surface animate-pulse" />
        ) : totalSaved === 0 ? (
          <Card className="rounded-2xl">
            <CardContent className="p-12 text-center space-y-3">
              <Heart className="mx-auto h-8 w-8 text-ink-muted" />
              <p className="font-serif text-xl text-ink">
                No saved favorites yet
              </p>
              <p className="text-xs text-ink-muted">
                Tap the heart icon on any organic product or Ecoplantix formulation to save it here.
              </p>
              <Link
                href="/collections"
                className="inline-flex h-10 items-center rounded-full bg-brand px-5 text-xs font-medium text-brand-foreground"
              >
                Explore Storefront
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-12">
            {/* Bijjam Farms Favorites */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Leaf className="h-5 w-5 text-brand" />
                <h2 className="font-serif text-2xl font-medium text-ink">
                  Bijjam Farms Favorites ({organicProducts.length})
                </h2>
              </div>

              {organicProducts.length === 0 ? (
                <p className="text-xs text-ink-muted">
                  No saved Bijjam Farms harvests yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {organicProducts.map((product) => (
                    <Card key={product.id} className="rounded-2xl">
                      <CardContent className="p-5 space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Badge variant="secondary">
                              {product.category.name}
                            </Badge>
                            <Link
                              href={`/products/${product.id}`}
                              className="mt-2 block font-serif text-lg font-medium text-ink hover:text-brand"
                            >
                              {product.name}
                            </Link>
                            <p className="font-mono text-sm font-semibold text-ink mt-1">
                              {formatPaise(product.variants[0]?.pricePaise ?? 0)}
                              <span className="ml-1.5 text-xs font-normal text-ink-muted">
                                ({product.variants[0]?.weightLabel})
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemove(product.id, 'ORGANIC')}
                            className="rounded-lg p-2 text-ink-muted hover:text-danger cursor-pointer"
                            aria-label="Remove from favorites"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <Button
                          type="button"
                          className="w-full h-10 rounded-full"
                          disabled={
                            product.stockStatus !== 'IN_STOCK' ||
                            !product.variants[0]
                          }
                          onClick={() => handleMoveOrganicToCart(product)}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>
                            {product.stockStatus === 'IN_STOCK'
                              ? 'Move to Cart'
                              : product.stockStatus}
                          </span>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* Ecoplantix Favorites */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-brand" />
                <h2 className="font-serif text-2xl font-medium text-ink">
                  Ecoplantix Favorites ({medicines.length})
                </h2>
              </div>

              {medicines.length === 0 ? (
                <p className="text-xs text-ink-muted">
                  No saved Ecoplantix formulations yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {medicines.map((med) => (
                    <Card key={med.id} className="rounded-2xl">
                      <CardContent className="p-5 space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Badge
                              variant={
                                med.requiresPrescription ? 'danger' : 'default'
                              }
                            >
                              {med.requiresPrescription ? 'RX REQUIRED' : 'OTC'}
                            </Badge>
                            <Link
                              href={`/medicines/${med.id}`}
                              className="mt-2 block font-serif text-lg font-medium text-ink hover:text-brand"
                            >
                              {med.name}
                            </Link>
                            <p className="font-mono text-sm font-semibold text-ink mt-1">
                              {formatPaise(med.pricePaise)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemove(med.id, 'ECOPLANTIX')}
                            className="rounded-lg p-2 text-ink-muted hover:text-danger cursor-pointer"
                            aria-label="Remove from favorites"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <Button
                          type="button"
                          className="w-full h-10 rounded-full"
                          disabled={med.stockStatus !== 'IN_STOCK'}
                          onClick={() => handleMoveEcoToCart(med)}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>
                            {med.stockStatus === 'IN_STOCK'
                              ? 'Move to Cart'
                              : med.stockStatus}
                          </span>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
