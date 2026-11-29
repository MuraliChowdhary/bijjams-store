export type UserRole = 'CUSTOMER' | 'PHARMACIST' | 'OPS_MANAGER' | 'ADMIN';
export type StockStatus = 'IN_STOCK' | 'PRE_LAUNCH' | 'OUT_OF_STOCK';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt?: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface Address {
  id: string;
  userId: string;
  type: 'SHIPPING' | 'BILLING';
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface CreateAddressInput {
  type: 'SHIPPING' | 'BILLING';
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
}

export interface MembershipPlan {
  id: string;
  name: string;
  durationDays: number;
  pricePaise: number;
  discountPct: number;
  active: boolean;
}

export interface UserMembership {
  id: string;
  userId: string;
  membershipId: string;
  startDate: string;
  endDate: string;
  status: string;
  membership: MembershipPlan;
}

export interface OrganicCategory {
  id: string;
  name: string;
  description?: string | null;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  weightLabel: string;
  pricePaise: number;
  memberPricePaise?: number | null;
  stockQuantity: number;
}

export interface OrganicProduct {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  category: OrganicCategory;
  stockStatus: StockStatus;
  isPreLaunch: boolean;
  concernTags: string[];
  labReportUrl?: string | null;
  farmDetails?: string | null;
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface OrganicCartItem {
  id: string;
  cartId: string;
  variantId: string;
  quantity: number;
  variant: ProductVariant & {
    product: Omit<OrganicProduct, 'category' | 'variants' | 'isPreLaunch'>;
  };
}

export interface OrganicCartSummary {
  cartId: string | null;
  items: OrganicCartItem[];
  hasMembership: boolean;
  subtotalPaise: number;
  memberDiscountPaise: number;
  tierDiscountPaise: number;
  shippingPaise: number;
  totalPaise: number;
  gamification: {
    freeShippingThresholdPaise: number;
    amountToFreeShippingPaise: number;
    freeShippingProgressPct: number;
    tierDiscountThresholdPaise: number;
    amountToTierDiscountPaise: number;
    tierDiscountProgressPct: number;
  };
}

export interface OrganicOrder {
  id: string;
  userId: string;
  status: string;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  totalPaise: number;
  couponCode?: string | null;
  deliverySlot?: string | null;
  trackingNumber?: string | null;
  courierPartner?: string | null;
  shippingAddressId: string;
  createdAt: string;
  items: Array<{
    id: string;
    orderId: string;
    variantId: string;
    quantity: number;
    pricePaise: number;
    variant?: ProductVariant & { product?: { id: string; name: string } };
  }>;
}

export interface MedicineBatch {
  id: string;
  medicineId: string;
  batchNumber: string;
  mfdDate: string;
  expiryDate: string;
  stockQuantity: number;
}

export interface Medicine {
  id: string;
  name: string;
  description: string;
  requiresPrescription: boolean;
  stockStatus: StockStatus;
  isPreLaunch: boolean;
  pricePaise: number;
  batches?: MedicineBatch[];
  createdAt: string;
  updatedAt: string;
}

export interface Prescription {
  id: string;
  userId: string;
  imageUrl: string;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string | null;
  notes?: string | null;
  reviewNotes?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
}

export interface PrescriptionWithUser extends Prescription {
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
}

export interface EcoplantixOrder {
  id: string;
  userId: string;
  prescriptionId?: string | null;
  prescription?: { id: string; status: string } | null;
  status: string;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  totalPaise: number;
  trackingNumber?: string | null;
  courierPartner?: string | null;
  shippingAddressId: string;
  createdAt: string;
  items: Array<{
    id: string;
    orderId: string;
    medicineId: string;
    quantity: number;
    pricePaise: number;
    medicine?: { id: string; name: string };
    batchAllocations: Array<{
      id: string;
      batchId: string;
      quantity: number;
      batch?: { batchNumber: string; expiryDate: string };
    }>;
  }>;
}

export interface AdminOrderRecord {
  id: string;
  orderNumber: string;
  domain: 'ORGANIC' | 'ECOPLANTIX';
  status: string;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  totalPaise: number;
  couponCode: string | null;
  deliverySlot: string | null;
  trackingNumber: string | null;
  courierPartner: string | null;
  dispatchNotes: string | null;
  paymentStatus: string;
  createdAt: string;
  customer: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
  };
  shippingAddress: {
    id: string;
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  } | null;
  prescription: {
    id: string;
    status: string;
    imageUrl: string;
    notes: string | null;
  } | null;
  items: Array<{
    id: string;
    name: string;
    variantLabel?: string;
    sku?: string;
    quantity: number;
    pricePaise: number;
    requiresPrescription?: boolean;
    batchAllocations?: Array<{
      batchNumber: string;
      expiryDate: string;
      quantity: number;
    }>;
  }>;
}

export interface FavoritesResponse {
  favorites: Array<{
    id: string;
    userId: string;
    domain: 'ORGANIC' | 'ECOPLANTIX';
    itemId: string;
    createdAt: string;
  }>;
  organicIds: string[];
  ecoplantixIds: string[];
  organicProducts: OrganicProduct[];
  medicines: Medicine[];
}

export interface AdminOrdersResponse {
  orders: AdminOrderRecord[];
  counts: {
    all: number;
    organic: number;
    ecoplantix: number;
    readyToDispatch: number;
    completed: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
