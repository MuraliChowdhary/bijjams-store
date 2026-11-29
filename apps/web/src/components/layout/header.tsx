'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FaCartShopping } from 'react-icons/fa6';
import {
  ArrowLeftRight,
  ChevronDown,
  FileText,
  Heart,
  LogOut,
  Package,
  Search,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { api } from '@/lib/api';
import { formatPaise } from '@/lib/utils';
import type { Medicine, OrganicProduct } from '@/lib/types';
import { MegaMenu } from './mega-menu';

type SearchResultItem =
  | { kind: 'organic'; id: string; title: string; subtitle: string; pricePaise: number }
  | { kind: 'ecoplantix'; id: string; title: string; subtitle: string; pricePaise: number };

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    store,
    switchStore,
    user,
    logout,
    cartCount,
    favoriteCount,
    activeOrderCount,
    openAuthModal,
    openCartDrawer,
  } = useApp();

  const [openMenu, setOpenMenu] = useState<'categories' | 'concern' | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setAccountOpen(false);
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        if (store === 'organic') {
          const { products } = await api.organic.listProducts();
          if (cancelled) return;
          setResults(
            products
              .filter(
                (p: OrganicProduct) =>
                  p.name.toLowerCase().includes(trimmed) ||
                  p.category.name.toLowerCase().includes(trimmed) ||
                  p.concernTags.some((t) => t.toLowerCase().includes(trimmed))
              )
              .slice(0, 6)
              .map((p: OrganicProduct): SearchResultItem => ({
                kind: 'organic',
                id: p.id,
                title: p.name,
                subtitle: p.category.name,
                pricePaise: p.variants[0]?.pricePaise ?? 0,
              }))
          );
        } else {
          const { medicines } = await api.ecoplantix.listMedicines();
          if (cancelled) return;
          setResults(
            medicines
              .filter(
                (m: Medicine) =>
                  m.name.toLowerCase().includes(trimmed) ||
                  m.description.toLowerCase().includes(trimmed)
              )
              .slice(0, 6)
              .map((m: Medicine): SearchResultItem => ({
                kind: 'ecoplantix',
                id: m.id,
                title: m.name,
                subtitle: m.requiresPrescription ? 'Rx Required' : 'OTC Formulation',
                pricePaise: m.pricePaise,
              }))
          );
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, store]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    router.push(
      trimmed ? `/collections?q=${encodeURIComponent(trimmed)}` : '/collections'
    );
  }

  const pillBase =
    'inline-flex h-8 items-center gap-1 rounded-full border px-3.5 text-[13px] font-medium transition-colors cursor-pointer';
  const pillInactive =
    'border-border bg-canvas/80 text-ink hover:bg-surface-muted';
  const pillActive = 'border-ink bg-ink text-canvas';

  const isShopAllActive = pathname === '/collections';
  const isCategoriesActive =
    openMenu === 'categories' || pathname.startsWith('/collections/');
  const isConcernActive =
    openMenu === 'concern' || pathname.startsWith('/concerns/');
  const isSpecialActive =
    pathname === '/collective' || pathname === '/prescriptions';
  const canAccessConsole =
    user &&
    (user.role === 'ADMIN' ||
      user.role === 'PHARMACIST' ||
      user.role === 'OPS_MANAGER');

  return (
    <header
      ref={headerRef}
      onMouseLeave={() => setOpenMenu(null)}
      className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-md"
    >
      <div className="mx-auto flex lg:grid lg:grid-cols-[1fr_auto_1fr] h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Compact Pill Nav + Anchored Dropdown */}
        <nav className="hidden lg:flex items-center gap-1.5 relative">
          <Link
            href="/collections"
            className={`${pillBase} ${isShopAllActive ? pillActive : pillInactive}`}
          >
            {store === 'organic' ? 'Pantry' : 'Shop All'}
          </Link>

          <div className="relative">
            <button
              type="button"
              onMouseEnter={() => setOpenMenu('categories')}
              onClick={() =>
                setOpenMenu((prev) =>
                  prev === 'categories' ? null : 'categories'
                )
              }
              className={`${pillBase} ${isCategoriesActive ? pillActive : pillInactive
                }`}
            >
              <span>Categories</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${openMenu === 'categories' ? 'rotate-180' : 'opacity-70'
                  }`}
              />
            </button>

            {openMenu === 'categories' && (
              <MegaMenu
                openMenu="categories"
                store={store}
                onClose={() => setOpenMenu(null)}
              />
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onMouseEnter={() => setOpenMenu('concern')}
              onClick={() =>
                setOpenMenu((prev) => (prev === 'concern' ? null : 'concern'))
              }
              className={`${pillBase} ${isConcernActive ? pillActive : pillInactive
                }`}
            >
              <span>By Concern</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${openMenu === 'concern' ? 'rotate-180' : 'opacity-70'
                  }`}
              />
            </button>

            {openMenu === 'concern' && (
              <MegaMenu
                openMenu="concern"
                store={store}
                onClose={() => setOpenMenu(null)}
              />
            )}
          </div>

          <Link
            href={store === 'organic' ? '/collective' : '/prescriptions'}
            className={`${pillBase} ${isSpecialActive ? pillActive : pillInactive}`}
          >
            {store === 'organic' ? 'Collective' : 'Rx Upload'}
          </Link>
        </nav>

        {/* Center: Clean Uppercase Wordmark */}
        <div className="flex items-center justify-center">
          <Link href="/" className="text-center">
            <span className="font-sans text-sm sm:text-[15px] font-bold uppercase tracking-[0.22em] text-ink">
              {store === 'organic' ? 'BIJJAM FARMS' : 'ECOPLANTIX'}
            </span>
          </Link>
        </div>

        {/* Right Utility Cluster: Store Switcher -> Search -> Favorites -> Account Dropdown -> Cart */}
        <div className="flex items-center justify-end gap-1.5">
          {/* 1. Store Switcher Pill */}
          <button
            type="button"
            onClick={() =>
              switchStore(store === 'organic' ? 'ecoplantix' : 'organic')
            }
            className={`${pillBase} ${pillInactive}`}
            title="Switch store domain"
          >
            <ArrowLeftRight className="h-3 w-3 text-accent" />
            <span className="hidden sm:inline">
              {store === 'organic' ? 'Ecoplantix' : 'Bijjam Farms'}
            </span>
          </button>

          {/* 2. Search Trigger */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              setOpenMenu(null);
              setAccountOpen(false);
            }}
            aria-label="Toggle search"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${searchOpen ? pillActive : pillInactive
              }`}
          >
            {searchOpen ? (
              <X className="h-3.5 w-3.5" />
            ) : (
              <Search className="h-3.5 w-3.5" />
            )}
          </button>

          {/* 3. Favorites Icon Button */}
          <Link
            href="/favorites"
            aria-label="Saved Favorites"
            className={`relative inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${pathname === '/favorites' ? pillActive : pillInactive
              }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${favoriteCount > 0 && pathname !== '/favorites'
                ? 'fill-[#D97757] text-[#D97757]'
                : ''
                }`}
            />
            {favoriteCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[9px] font-semibold text-white">
                {favoriteCount}
              </span>
            )}
          </Link>

          {/* 4. Account Dropdown (shadcn-style clean menu) */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((v) => !v);
                  setOpenMenu(null);
                  setSearchOpen(false);
                }}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className={`${pillBase} ${accountOpen ? pillActive : pillInactive
                  }`}
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline max-w-20 truncate">
                  {user.fullName.split(' ')[0]}
                </span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-150 ${accountOpen ? 'rotate-180' : 'opacity-70'
                    }`}
                />
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-[0_10px_30px_rgba(20,20,19,0.08)]"
                >
                  <div className="px-3 py-2 border-b border-border/70 mb-1">
                    <p className="truncate text-xs font-semibold text-ink">
                      {user.fullName}
                    </p>
                    <p className="truncate text-[11px] text-ink-muted">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href="/orders"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-ink hover:bg-surface-muted transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Package className="h-3.5 w-3.5 text-ink-muted" />
                      <span>My Orders</span>
                    </span>
                    {activeOrderCount > 0 && (
                      <span className="rounded-full bg-brand px-1.5 py-0.5 font-mono text-[10px] font-semibold text-brand-foreground">
                        {activeOrderCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    href="/favorites"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-ink hover:bg-surface-muted transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Heart className="h-3.5 w-3.5 text-ink-muted" />
                      <span>Saved Favorites</span>
                    </span>
                    {favoriteCount > 0 && (
                      <span className="font-mono text-[11px] text-ink-muted">
                        {favoriteCount}
                      </span>
                    )}
                  </Link>

                  {store === 'ecoplantix' && (
                    <Link
                      href="/account/prescriptions"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-ink hover:bg-surface-muted transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5 text-ink-muted" />
                      <span>Prescriptions</span>
                    </Link>
                  )}

                  <Link
                    href="/account"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-ink hover:bg-surface-muted transition-colors"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-ink-muted" />
                    <span>Profile &amp; Addresses</span>
                  </Link>

                  {canAccessConsole && (
                    <Link
                      href={user.role === 'OPS_MANAGER' ? '/admin/orders' : '/admin'}
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-brand hover:bg-surface-muted transition-colors"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Admin Console</span>
                    </Link>
                  )}

                  <div className="my-1 h-px bg-border/70" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className={`${pillBase} ${pillInactive}`}
            >
              <span>Sign In</span>
            </button>
          )}

          {/* 5. Cart Pill Button (far right) */}
          <button
            type="button"
            onClick={openCartDrawer}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3 text-[13px] font-medium text-canvas hover:opacity-90 transition-opacity cursor-pointer"
            aria-label="Shopping Bag"
          >
            <FaCartShopping className="h-3.5 w-3.5" />
            <span className="font-mono text-xs">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* Expandable Predictive Search Bar */}
      {searchOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="mx-auto max-w-2xl relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                store === 'organic'
                  ? 'Search A2 Ghee, Khapli Atta, Low GI Millets… (Press Enter)'
                  : 'Search Ayurvedic formulations, Rx medicines… (Press Enter)'
              }
              className="h-10 w-full rounded-full border border-border bg-canvas pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-brand/25"
            />
            {query.trim().length >= 2 && (
              <div className="mt-2 rounded-2xl border border-border bg-surface p-2 shadow-sm">
                {searching ? (
                  <p className="px-3 py-3 text-xs text-ink-muted">Searching…</p>
                ) : results.length === 0 ? (
                  <p className="px-3 py-3 text-xs text-ink-muted">
                    No matching items found. Press Enter to view all collections.
                  </p>
                ) : (
                  <ul className="divide-y divide-border/60">
                    {results.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={
                            item.kind === 'organic'
                              ? `/products/${item.id}`
                              : `/medicines/${item.id}`
                          }
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-surface-muted transition-colors"
                        >
                          <div>
                            <p className="font-medium text-ink">{item.title}</p>
                            <p className="text-xs text-ink-muted">
                              {item.subtitle}
                            </p>
                          </div>
                          <span className="font-mono text-xs font-semibold text-ink">
                            {formatPaise(item.pricePaise)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </form>
        </div>
      )}
    </header>
  );
}
