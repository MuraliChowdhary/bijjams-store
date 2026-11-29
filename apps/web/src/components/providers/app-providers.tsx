'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  STORE_COOKIE_NAME,
  StoreDomain,
  StoreSlug,
  TOKEN_COOKIE_NAME,
  slugToDomain,
} from '@/lib/store';
import type {
  AuthUser,
  Medicine,
  OrganicCartSummary,
  UserMembership,
} from '@/lib/types';

const AuthModal = dynamic(
  () => import('@/components/auth/auth-modal').then((m) => m.AuthModal),
  { ssr: false }
);

const OrganicCartDrawer = dynamic(
  () =>
    import('@/components/organic/organic-cart-drawer').then(
      (m) => m.OrganicCartDrawer
    ),
  { ssr: false }
);

const EcoplantixCartDrawer = dynamic(
  () =>
    import('@/components/ecoplantix/eco-cart-drawer').then(
      (m) => m.EcoplantixCartDrawer
    ),
  { ssr: false }
);

export interface EcoCartItem {
  medicine: Medicine;
  quantity: number;
}

interface AppContextValue {
  store: StoreSlug;
  domain: StoreDomain;
  switchStore: (nextStore: StoreSlug) => void;
  user: AuthUser | null;
  token: string | null;
  membership: UserMembership | null;
  setMembership: (m: UserMembership | null) => void;
  authLoading: boolean;
  cartCount: number;
  cartSummary: OrganicCartSummary | null;
  setCartSummary: (summary: OrganicCartSummary | null) => void;
  refreshCartCount: () => Promise<void>;
  addToOrganicCart: (variantId: string, quantity?: number) => Promise<void>;
  ecoCartItems: EcoCartItem[];
  addToEcoCart: (medicine: Medicine, quantity?: number) => void;
  updateEcoCartQty: (medicineId: string, quantity: number) => void;
  clearEcoCart: () => void;
  favoriteOrganicIds: string[];
  favoriteEcoIds: string[];
  favoriteCount: number;
  isFavorited: (itemId: string, targetDomain?: StoreDomain) => boolean;
  toggleFavorite: (itemId: string, targetDomain?: StoreDomain) => Promise<void>;
  activeOrderCount: number;
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  loginWithSession: (user: AuthUser, token: string) => void;
  logout: () => void;
  openAuthModal: (defaultMode?: 'login' | 'register') => void;
  showToast: (message: string, variant?: 'success' | 'info' | 'error') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({
  initialStore,
  children,
}: {
  initialStore: StoreSlug;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [store, setStore] = useState<StoreSlug>(initialStore);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [membership, setMembership] = useState<UserMembership | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [cartSummary, setCartSummaryState] = useState<OrganicCartSummary | null>(null);
  const [organicCartCount, setOrganicCartCount] = useState<number>(0);
  const [ecoCartItems, setEcoCartItems] = useState<EcoCartItem[]>([]);
  const [favoriteOrganicIds, setFavoriteOrganicIds] = useState<string[]>([]);
  const [favoriteEcoIds, setFavoriteEcoIds] = useState<string[]>([]);
  const [activeOrderCount, setActiveOrderCount] = useState<number>(0);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'info' | 'error';
  } | null>(null);

  const showToast = useCallback(
    (message: string, variant: 'success' | 'info' | 'error' = 'info') => {
      setToast({ message, variant });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 5000);
    },
    []
  );

  const domain = useMemo(() => slugToDomain(store), [store]);

  useEffect(() => {
    document.documentElement.setAttribute('data-store', store);
  }, [store]);

  const setCartSummary = useCallback((summary: OrganicCartSummary | null) => {
    setCartSummaryState(summary);
    if (summary) {
      setOrganicCartCount(
        summary.items.reduce((sum, item) => sum + item.quantity, 0)
      );
    } else {
      setOrganicCartCount(0);
    }
  }, []);

  const refreshCartCount = useCallback(
    async (activeToken?: string | null, activeStore?: StoreSlug) => {
      const t = activeToken ?? token;
      const s = activeStore ?? store;
      if (!t || s !== 'organic') {
        return;
      }
      try {
        const cart = await api.organic.getCart(t);
        setCartSummary(cart);
      } catch {
        // Ignore transient offline/auth errors
      }
    },
    [token, store, setCartSummary]
  );

  const refreshUserMeta = useCallback(
    async (activeToken: string, activeDomain: StoreDomain) => {
      try {
        const [favRes, orgOrdRes, ecoOrdRes] = await Promise.all([
          api.favorites.list(activeToken, activeDomain).catch(() => null),
          api.organic.listOrders(activeToken).catch(() => ({ orders: [] })),
          api.ecoplantix.listOrders(activeToken).catch(() => ({ orders: [] })),
        ]);
        if (favRes) {
          setFavoriteOrganicIds(favRes.organicIds);
          setFavoriteEcoIds(favRes.ecoplantixIds);
        }
        const activeOrg = orgOrdRes.orders.filter(
          (o) => !['DELIVERED', 'CANCELLED'].includes(o.status)
        ).length;
        const activeEco = ecoOrdRes.orders.filter(
          (o) => !['DELIVERED', 'CANCELLED'].includes(o.status)
        ).length;
        setActiveOrderCount(activeOrg + activeEco);
      } catch {
        // ignore
      }
    },
    []
  );

  useEffect(() => {
    const savedToken =
      typeof window !== 'undefined' ? localStorage.getItem(TOKEN_COOKIE_NAME) : null;
    if (!savedToken) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const [meRes, memRes] = await Promise.all([
          api.auth.me(savedToken, domain),
          api.memberships.me(savedToken, domain).catch(() => ({ membership: null })),
        ]);
        if (!cancelled) {
          setToken(savedToken);
          setUser(meRes.user);
          setMembership(memRes.membership);
          await Promise.all([
            refreshCartCount(savedToken, store),
            refreshUserMeta(savedToken, domain),
          ]);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_COOKIE_NAME);
          document.cookie = `${TOKEN_COOKIE_NAME}=; path=/; max-age=0`;
        }
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [domain, store, refreshCartCount, refreshUserMeta]);

  const switchStore = useCallback(
    (nextStore: StoreSlug) => {
      setStore(nextStore);
      setCartDrawerOpen(false);
      document.documentElement.setAttribute('data-store', nextStore);
      document.cookie = `${STORE_COOKIE_NAME}=${nextStore}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
      router.refresh();
    },
    [router]
  );

  const loginWithSession = useCallback(
    (nextUser: AuthUser, nextToken: string) => {
      localStorage.setItem(TOKEN_COOKIE_NAME, nextToken);
      document.cookie = `${TOKEN_COOKIE_NAME}=${nextToken}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
      setToken(nextToken);
      setUser(nextUser);
      setAuthModalOpen(false);
      void refreshCartCount(nextToken, store);
      void refreshUserMeta(nextToken, domain);
      void api.memberships
        .me(nextToken, domain)
        .then((res) => setMembership(res.membership))
        .catch(() => { });
    },
    [domain, store, refreshCartCount, refreshUserMeta]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_COOKIE_NAME);
    document.cookie = `${TOKEN_COOKIE_NAME}=; path=/; max-age=0`;
    setToken(null);
    setUser(null);
    setMembership(null);
    setCartSummary(null);
    setEcoCartItems([]);
    setFavoriteOrganicIds([]);
    setFavoriteEcoIds([]);
    setActiveOrderCount(0);
    setCartDrawerOpen(false);
    router.refresh();
  }, [router, setCartSummary]);

  const openAuthModal = useCallback((defaultMode: 'login' | 'register' = 'login') => {
    setAuthModalMode(defaultMode);
    setAuthModalOpen(true);
  }, []);

  const addToOrganicCart = useCallback(
    async (variantId: string, quantity = 1) => {
      if (!token) {
        openAuthModal('login');
        return;
      }
      const existingQty =
        cartSummary?.items.find((i) => i.variantId === variantId)?.quantity ?? 0;
      const updated = await api.organic.upsertCartItem(
        token,
        variantId,
        existingQty + quantity
      );
      setCartSummary(updated);
      setCartDrawerOpen(true);
    },
    [token, cartSummary, openAuthModal, setCartSummary]
  );

  const addToEcoCart = useCallback((medicine: Medicine, quantity = 1) => {
    setEcoCartItems((prev) => {
      const existing = prev.find((i) => i.medicine.id === medicine.id);
      if (existing) {
        return prev.map((i) =>
          i.medicine.id === medicine.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { medicine, quantity }];
    });
    setCartDrawerOpen(true);
  }, []);

  const updateEcoCartQty = useCallback((medicineId: string, quantity: number) => {
    setEcoCartItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.medicine.id !== medicineId)
        : prev.map((i) =>
          i.medicine.id === medicineId ? { ...i, quantity } : i
        )
    );
  }, []);

  const clearEcoCart = useCallback(() => {
    setEcoCartItems([]);
  }, []);

  const isFavorited = useCallback(
    (itemId: string, targetDomain: StoreDomain = domain) => {
      return targetDomain === 'ORGANIC'
        ? favoriteOrganicIds.includes(itemId)
        : favoriteEcoIds.includes(itemId);
    },
    [domain, favoriteOrganicIds, favoriteEcoIds]
  );

  const toggleFavorite = useCallback(
    async (itemId: string, targetDomain: StoreDomain = domain) => {
      if (!token) {
        openAuthModal('login');
        return;
      }

      const currentlyFav = isFavorited(itemId, targetDomain);
      const setter =
        targetDomain === 'ORGANIC' ? setFavoriteOrganicIds : setFavoriteEcoIds;

      // Optimistic update
      setter((prev) =>
        currentlyFav ? prev.filter((id) => id !== itemId) : [...prev, itemId]
      );

      try {
        const res = await api.favorites.toggle(token, itemId, targetDomain);
        showToast(
          res.favorited ? 'Saved to Favorites' : 'Removed from Favorites',
          res.favorited ? 'success' : 'info'
        );
      } catch {
        // Revert on error
        setter((prev) =>
          currentlyFav ? [...prev, itemId] : prev.filter((id) => id !== itemId)
        );
        showToast('Could not update Favorites.', 'error');
      }
    },
    [token, domain, isFavorited, openAuthModal, showToast]
  );

  const favoriteCount = useMemo(
    () => favoriteOrganicIds.length + favoriteEcoIds.length,
    [favoriteOrganicIds.length, favoriteEcoIds.length]
  );

  const openCartDrawer = useCallback(() => {
    if (store === 'organic' && !token) {
      openAuthModal('login');
      return;
    }
    setCartDrawerOpen(true);
    if (store === 'organic') {
      void refreshCartCount();
    }
  }, [store, token, openAuthModal, refreshCartCount]);

  const closeCartDrawer = useCallback(() => {
    setCartDrawerOpen(false);
  }, []);

  const cartCount = useMemo(() => {
    if (store === 'ecoplantix') {
      return ecoCartItems.reduce((sum, i) => sum + i.quantity, 0);
    }
    return organicCartCount;
  }, [store, ecoCartItems, organicCartCount]);

  const value = useMemo<AppContextValue>(
    () => ({
      store,
      domain,
      switchStore,
      user,
      token,
      membership,
      setMembership,
      authLoading,
      cartCount,
      cartSummary,
      setCartSummary,
      refreshCartCount: () => refreshCartCount(),
      addToOrganicCart,
      ecoCartItems,
      addToEcoCart,
      updateEcoCartQty,
      clearEcoCart,
      favoriteOrganicIds,
      favoriteEcoIds,
      favoriteCount,
      isFavorited,
      toggleFavorite,
      activeOrderCount,
      cartDrawerOpen,
      openCartDrawer,
      closeCartDrawer,
      loginWithSession,
      logout,
      openAuthModal,
      showToast,
    }),
    [
      store,
      domain,
      switchStore,
      user,
      token,
      membership,
      authLoading,
      cartCount,
      cartSummary,
      setCartSummary,
      refreshCartCount,
      addToOrganicCart,
      ecoCartItems,
      addToEcoCart,
      updateEcoCartQty,
      clearEcoCart,
      favoriteOrganicIds,
      favoriteEcoIds,
      favoriteCount,
      isFavorited,
      toggleFavorite,
      activeOrderCount,
      cartDrawerOpen,
      openCartDrawer,
      closeCartDrawer,
      loginWithSession,
      logout,
      openAuthModal,
      showToast,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] max-w-sm rounded-2xl border px-4 py-3 text-xs font-medium shadow-md backdrop-blur-md transition-all ${toast.variant === 'success'
            ? 'border-success/40 bg-surface text-success'
            : toast.variant === 'error'
              ? 'border-danger/40 bg-surface text-danger'
              : 'border-border bg-ink text-canvas'
            }`}
        >
          {toast.message}
        </div>
      )}
      {authModalOpen && (
        <AuthModal
          open={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
        />
      )}
      {cartDrawerOpen && store === 'organic' && (
        <OrganicCartDrawer
          open={cartDrawerOpen}
          onClose={() => setCartDrawerOpen(false)}
        />
      )}
      {cartDrawerOpen && store === 'ecoplantix' && (
        <EcoplantixCartDrawer
          open={cartDrawerOpen}
          onClose={() => setCartDrawerOpen(false)}
        />
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProviders');
  }
  return ctx;
}
