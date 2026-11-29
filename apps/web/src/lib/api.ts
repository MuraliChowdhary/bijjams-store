import { StoreDomain } from './store';
import type {
  Address,
  AdminOrdersResponse,
  AuthResponse,
  AuthUser,
  CreateAddressInput,
  EcoplantixOrder,
  FavoritesResponse,
  Medicine,
  MembershipPlan,
  OrganicCartSummary,
  OrganicOrder,
  OrganicProduct,
  Prescription,
  PrescriptionWithUser,
  StockStatus,
  UserMembership,
} from './types';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export class ApiError extends Error {
  public readonly status: number;
  public readonly details?: Array<{ path: string; message: string }>;

  constructor(
    message: string,
    status: number,
    details?: Array<{ path: string; message: string }>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  domain?: StoreDomain;
  token?: string | null;
  body?: unknown;
}

async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { domain = 'ORGANIC', token, body, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  headers.set('x-store-domain', domain);

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      typeof data.error === 'string' ? data.error : `Request failed (${response.status})`,
      response.status,
      Array.isArray(data.details) ? data.details : undefined
    );
  }

  return data as T;
}

export const api = {
  auth: {
    register(input: { email: string; password: string; fullName: string }, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<AuthResponse>('/api/auth/register', {
        method: 'POST',
        domain,
        body: input,
      });
    },
    login(input: { email: string; password: string }, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<AuthResponse>('/api/auth/login', {
        method: 'POST',
        domain,
        body: input,
      });
    },
    me(token: string, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ user: AuthUser }>('/api/auth/me', {
        method: 'GET',
        domain,
        token,
      });
    },
  },

  addresses: {
    list(token: string, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ addresses: Address[] }>('/api/addresses', {
        method: 'GET',
        domain,
        token,
      });
    },
    create(token: string, input: CreateAddressInput, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ address: Address }>('/api/addresses', {
        method: 'POST',
        domain,
        token,
        body: input,
      });
    },
    remove(token: string, id: string, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ deleted: boolean }>(`/api/addresses/${id}`, {
        method: 'DELETE',
        domain,
        token,
      });
    },
  },

  memberships: {
    plans(domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ plans: MembershipPlan[] }>('/api/memberships/plans', {
        method: 'GET',
        domain,
      });
    },
    me(token: string, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ membership: UserMembership | null }>('/api/memberships/me', {
        method: 'GET',
        domain,
        token,
      });
    },
    subscribe(token: string, membershipId: string, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ subscription: UserMembership }>('/api/memberships/subscribe', {
        method: 'POST',
        domain,
        token,
        body: { membershipId },
      });
    },
  },

  organic: {
    listProducts(filters?: { category?: string; concern?: string }) {
      const params = new URLSearchParams();
      if (filters?.category) params.set('category', filters.category);
      if (filters?.concern) params.set('concern', filters.concern);
      const qs = params.toString();
      return apiFetch<{ products: OrganicProduct[] }>(
        `/api/organic/products${qs ? `?${qs}` : ''}`,
        { method: 'GET', domain: 'ORGANIC' }
      );
    },
    getProduct(id: string) {
      return apiFetch<{ product: OrganicProduct }>(`/api/organic/products/${id}`, {
        method: 'GET',
        domain: 'ORGANIC',
      });
    },
    getCart(token: string) {
      return apiFetch<OrganicCartSummary>('/api/organic/cart', {
        method: 'GET',
        domain: 'ORGANIC',
        token,
      });
    },
    upsertCartItem(token: string, variantId: string, quantity: number) {
      return apiFetch<OrganicCartSummary>('/api/organic/cart/items', {
        method: 'POST',
        domain: 'ORGANIC',
        token,
        body: { variantId, quantity },
      });
    },
    removeCartItem(token: string, variantId: string) {
      return apiFetch<OrganicCartSummary>(`/api/organic/cart/items/${variantId}`, {
        method: 'DELETE',
        domain: 'ORGANIC',
        token,
      });
    },
    listOrders(token: string) {
      return apiFetch<{ orders: OrganicOrder[] }>('/api/organic/checkout', {
        method: 'GET',
        domain: 'ORGANIC',
        token,
      });
    },
    checkout(token: string, input: { shippingAddressId: string; couponCode?: string }) {
      return apiFetch<{ order: OrganicOrder }>('/api/organic/checkout', {
        method: 'POST',
        domain: 'ORGANIC',
        token,
        body: input,
      });
    },
    updateStockStatus(token: string, id: string, stockStatus: StockStatus) {
      return apiFetch<{ product: OrganicProduct }>(
        `/api/organic/products/${id}/stock-status`,
        {
          method: 'PATCH',
          domain: 'ORGANIC',
          token,
          body: { stockStatus },
        }
      );
    },
  },

  ecoplantix: {
    listMedicines(filters?: { requiresPrescription?: boolean }) {
      const params = new URLSearchParams();
      if (filters?.requiresPrescription !== undefined) {
        params.set('requiresPrescription', String(filters.requiresPrescription));
      }
      const qs = params.toString();
      return apiFetch<{ medicines: Medicine[] }>(
        `/api/ecoplantix/medicines${qs ? `?${qs}` : ''}`,
        { method: 'GET', domain: 'ECOPLANTIX' }
      );
    },
    getMedicine(id: string) {
      return apiFetch<{ medicine: Medicine }>(`/api/ecoplantix/medicines/${id}`, {
        method: 'GET',
        domain: 'ECOPLANTIX',
      });
    },
    listMyPrescriptions(token: string) {
      return apiFetch<{ prescriptions: Prescription[] }>('/api/ecoplantix/prescriptions/my', {
        method: 'GET',
        domain: 'ECOPLANTIX',
        token,
      });
    },
    listReviewQueue(token: string) {
      return apiFetch<{ prescriptions: PrescriptionWithUser[] }>(
        '/api/ecoplantix/prescriptions/queue',
        {
          method: 'GET',
          domain: 'ECOPLANTIX',
          token,
        }
      );
    },
    updateStockStatus(token: string, id: string, stockStatus: StockStatus) {
      return apiFetch<{ medicine: Medicine }>(
        `/api/ecoplantix/medicines/${id}/stock-status`,
        {
          method: 'PATCH',
          domain: 'ECOPLANTIX',
          token,
          body: { stockStatus },
        }
      );
    },
    addBatch(
      token: string,
      medicineId: string,
      input: {
        batchNumber: string;
        mfdDate: string;
        expiryDate: string;
        stockQuantity: number;
      }
    ) {
      return apiFetch<{ batch: unknown }>(
        `/api/ecoplantix/medicines/${medicineId}/batches`,
        {
          method: 'POST',
          domain: 'ECOPLANTIX',
          token,
          body: input,
        }
      );
    },
    uploadPrescription(token: string, imageUrl: string) {
      return apiFetch<{ prescription: Prescription }>('/api/ecoplantix/prescriptions', {
        method: 'POST',
        domain: 'ECOPLANTIX',
        token,
        body: { imageUrl },
      });
    },
    reviewPrescription(
      token: string,
      id: string,
      input: { status: 'APPROVED' | 'REJECTED'; notes?: string }
    ) {
      return apiFetch<{ prescription: Prescription }>(
        `/api/ecoplantix/prescriptions/${id}/review`,
        {
          method: 'PATCH',
          domain: 'ECOPLANTIX',
          token,
          body: input,
        }
      );
    },
    listOrders(token: string) {
      return apiFetch<{ orders: EcoplantixOrder[] }>('/api/ecoplantix/checkout', {
        method: 'GET',
        domain: 'ECOPLANTIX',
        token,
      });
    },
    checkout(
      token: string,
      input: {
        shippingAddressId: string;
        prescriptionId?: string;
        items: Array<{ medicineId: string; quantity: number }>;
      }
    ) {
      return apiFetch<{ order: EcoplantixOrder }>('/api/ecoplantix/checkout', {
        method: 'POST',
        domain: 'ECOPLANTIX',
        token,
        body: input,
      });
    },
  },

  admin: {
    listOrders(
      token: string,
      params?: {
        domain?: 'ALL' | 'ORGANIC' | 'ECOPLANTIX';
        status?: string;
        orderNumber?: string;
        page?: number;
        limit?: number;
      }
    ) {
      const qs = new URLSearchParams();
      if (params?.domain) qs.set('domain', params.domain);
      if (params?.status) qs.set('status', params.status);
      if (params?.orderNumber) qs.set('orderNumber', params.orderNumber);
      if (params?.page) qs.set('page', String(params.page));
      if (params?.limit) qs.set('limit', String(params.limit));
      const query = qs.toString();
      return apiFetch<AdminOrdersResponse>(
        `/api/admin/orders${query ? `?${query}` : ''}`,
        {
          method: 'GET',
          domain: 'ORGANIC',
          token,
        }
      );
    },
    updateOrderStatus(
      token: string,
      domain: 'ORGANIC' | 'ECOPLANTIX',
      orderId: string,
      input: {
        status: string;
        trackingNumber?: string;
        courierPartner?: string;
        dispatchNotes?: string;
      }
    ) {
      return apiFetch<{ order: unknown }>(
        `/api/admin/orders/${domain}/${orderId}/status`,
        {
          method: 'PATCH',
          domain,
          token,
          body: input,
        }
      );
    },
  },

  favorites: {
    list(token: string, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<FavoritesResponse>('/api/favorites', {
        method: 'GET',
        domain,
        token,
      });
    },
    toggle(token: string, itemId: string, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ favorited: boolean; domain: StoreDomain; itemId: string }>(
        '/api/favorites/toggle',
        {
          method: 'POST',
          domain,
          token,
          body: { itemId, domain },
        }
      );
    },
    remove(token: string, itemId: string, domain: StoreDomain = 'ORGANIC') {
      return apiFetch<{ deleted: boolean }>(
        `/api/favorites/${itemId}?domain=${domain}`,
        {
          method: 'DELETE',
          domain,
          token,
        }
      );
    },
  },
};
