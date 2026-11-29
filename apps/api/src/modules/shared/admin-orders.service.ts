import { prisma } from '@bijjam/db';
import { AppError } from '../../middleware/error-handler';

export type OrderDomainFilter = 'ALL' | 'ORGANIC' | 'ECOPLANTIX';

const ORGANIC_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'PACKED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

const ECO_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'DISPENSED', 'CANCELLED'],
  CONFIRMED: ['DISPENSED', 'CANCELLED'],
  DISPENSED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

const ECO_DISPATCH_STATUSES = new Set(['DISPENSED', 'SHIPPED', 'DELIVERED']);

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

export async function listAdminOrders(
  filters: {
    domain?: OrderDomainFilter;
    status?: string;
    orderNumber?: string;
    page?: number;
    limit?: number;
  },
  db: typeof prisma = prisma
) {
  const domainFilter = filters.domain ?? 'ALL';
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(100, Math.max(1, filters.limit ?? 20));

  const [rawOrganic, rawEco] = await Promise.all([
    domainFilter === 'ECOPLANTIX'
      ? Promise.resolve([])
      : db.organicOrder.findMany({
          include: {
            user: { select: { id: true, fullName: true, email: true } },
            items: {
              include: {
                variant: {
                  include: { product: { select: { id: true, name: true } } },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
    domainFilter === 'ORGANIC'
      ? Promise.resolve([])
      : db.ecoplantixOrder.findMany({
          include: {
            user: { select: { id: true, fullName: true, email: true } },
            prescription: {
              select: { id: true, status: true, imageUrl: true, notes: true },
            },
            items: {
              include: {
                medicine: {
                  select: { id: true, name: true, requiresPrescription: true },
                },
                batchAllocations: {
                  include: {
                    batch: { select: { batchNumber: true, expiryDate: true } },
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
  ]);

  const addressIds = Array.from(
    new Set([
      ...rawOrganic.map((o) => o.shippingAddressId),
      ...rawEco.map((o) => o.shippingAddressId),
    ])
  );
  const orderIds = [
    ...rawOrganic.map((o) => o.id),
    ...rawEco.map((o) => o.id),
  ];

  const [addresses, payments] = await Promise.all([
    addressIds.length > 0
      ? db.address.findMany({ where: { id: { in: addressIds } } })
      : Promise.resolve([]),
    orderIds.length > 0
      ? db.payment.findMany({ where: { orderId: { in: orderIds } } })
      : Promise.resolve([]),
  ]);

  const addressMap = new Map(addresses.map((a) => [a.id, a]));
  const paymentMap = new Map(payments.map((p) => [p.orderId, p]));

  const organicRecords: AdminOrderRecord[] = rawOrganic.map((o) => {
    const addr = addressMap.get(o.shippingAddressId) ?? null;
    const pay = paymentMap.get(o.id);
    return {
      id: o.id,
      orderNumber: `ORG-${o.id.slice(-8).toUpperCase()}`,
      domain: 'ORGANIC',
      status: o.status,
      subtotalPaise: o.subtotalPaise,
      discountPaise: o.discountPaise,
      shippingPaise: o.shippingPaise,
      totalPaise: o.totalPaise,
      couponCode: o.couponCode ?? null,
      deliverySlot: o.deliverySlot ?? null,
      trackingNumber: o.trackingNumber ?? null,
      courierPartner: o.courierPartner ?? null,
      dispatchNotes: o.dispatchNotes ?? null,
      paymentStatus: pay?.status ?? 'PENDING',
      createdAt: o.createdAt.toISOString(),
      customer: {
        id: o.user.id,
        fullName: o.user.fullName,
        email: o.user.email,
        phone: addr?.phone ?? null,
      },
      shippingAddress: addr
        ? {
            id: addr.id,
            fullName: addr.fullName,
            phone: addr.phone,
            addressLine1: addr.addressLine1,
            addressLine2: addr.addressLine2 ?? null,
            city: addr.city,
            state: addr.state,
            postalCode: addr.postalCode,
            country: addr.country,
          }
        : null,
      prescription: null,
      items: o.items.map((item) => ({
        id: item.id,
        name: item.variant.product.name,
        variantLabel: item.variant.weightLabel,
        sku: item.variant.sku,
        quantity: item.quantity,
        pricePaise: item.pricePaise,
      })),
    };
  });

  const ecoRecords: AdminOrderRecord[] = rawEco.map((o) => {
    const addr = addressMap.get(o.shippingAddressId) ?? null;
    const pay = paymentMap.get(o.id);
    return {
      id: o.id,
      orderNumber: `ECO-${o.id.slice(-8).toUpperCase()}`,
      domain: 'ECOPLANTIX',
      status: o.status,
      subtotalPaise: o.subtotalPaise,
      discountPaise: o.discountPaise,
      shippingPaise: o.shippingPaise,
      totalPaise: o.totalPaise,
      couponCode: null,
      deliverySlot: null,
      trackingNumber: o.trackingNumber ?? null,
      courierPartner: o.courierPartner ?? null,
      dispatchNotes: o.dispatchNotes ?? null,
      paymentStatus: pay?.status ?? 'PENDING',
      createdAt: o.createdAt.toISOString(),
      customer: {
        id: o.user.id,
        fullName: o.user.fullName,
        email: o.user.email,
        phone: addr?.phone ?? null,
      },
      shippingAddress: addr
        ? {
            id: addr.id,
            fullName: addr.fullName,
            phone: addr.phone,
            addressLine1: addr.addressLine1,
            addressLine2: addr.addressLine2 ?? null,
            city: addr.city,
            state: addr.state,
            postalCode: addr.postalCode,
            country: addr.country,
          }
        : null,
      prescription: o.prescription
        ? {
            id: o.prescription.id,
            status: o.prescription.status,
            imageUrl: o.prescription.imageUrl,
            notes: o.prescription.notes ?? null,
          }
        : null,
      items: o.items.map((item) => ({
        id: item.id,
        name: item.medicine.name,
        quantity: item.quantity,
        pricePaise: item.pricePaise,
        requiresPrescription: item.medicine.requiresPrescription,
        batchAllocations: item.batchAllocations.map((b) => ({
          batchNumber: b.batch.batchNumber,
          expiryDate: b.batch.expiryDate.toISOString(),
          quantity: b.quantity,
        })),
      })),
    };
  });

  const combined = [...organicRecords, ...ecoRecords].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const counts = {
    all: combined.length,
    organic: organicRecords.length,
    ecoplantix: ecoRecords.length,
    readyToDispatch: combined.filter((o) =>
      ['PENDING', 'CONFIRMED', 'PACKED', 'DISPENSED'].includes(o.status)
    ).length,
    completed: combined.filter((o) => o.status === 'DELIVERED').length,
  };

  let filtered = combined;
  if (filters.status) {
    const targetStatus = filters.status.toUpperCase();
    if (targetStatus === 'READY_TO_DISPATCH') {
      filtered = filtered.filter((o) =>
        ['PENDING', 'CONFIRMED', 'PACKED', 'DISPENSED'].includes(o.status)
      );
    } else if (targetStatus === 'COMPLETED') {
      filtered = filtered.filter((o) => o.status === 'DELIVERED');
    } else {
      filtered = filtered.filter((o) => o.status === targetStatus);
    }
  }

  if (filters.orderNumber) {
    const q = filters.orderNumber.trim().toLowerCase();
    filtered = filtered.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;
  const paginated = filtered.slice(offset, offset + limit);

  return {
    orders: paginated,
    counts,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

export async function updateAdminOrderStatus(
  domain: 'ORGANIC' | 'ECOPLANTIX',
  orderId: string,
  input: {
    status: string;
    trackingNumber?: string;
    courierPartner?: string;
    dispatchNotes?: string;
  },
  db: typeof prisma = prisma
) {
  const nextStatus = input.status.toUpperCase();

  if (domain === 'ORGANIC') {
    const existing = await db.organicOrder.findUnique({ where: { id: orderId } });
    if (!existing) {
      throw new AppError('Organic order not found', 404);
    }
    const allowed = ORGANIC_TRANSITIONS[existing.status] ?? [];
    if (!allowed.includes(nextStatus)) {
      throw new AppError(
        `Invalid Organic status transition: ${existing.status} -> ${nextStatus}`,
        400
      );
    }

    const updated = await db.organicOrder.update({
      where: { id: orderId },
      data: {
        status: nextStatus,
        ...(input.trackingNumber !== undefined
          ? { trackingNumber: input.trackingNumber }
          : {}),
        ...(input.courierPartner !== undefined
          ? { courierPartner: input.courierPartner }
          : {}),
        ...(input.dispatchNotes !== undefined
          ? { dispatchNotes: input.dispatchNotes }
          : {}),
      },
    });
    return updated;
  }

  const existing = await db.ecoplantixOrder.findUnique({
    where: { id: orderId },
    include: {
      prescription: true,
      items: {
        include: {
          medicine: { select: { requiresPrescription: true } },
        },
      },
    },
  });
  if (!existing) {
    throw new AppError('Ecoplantix order not found', 404);
  }

  const allowed = ECO_TRANSITIONS[existing.status] ?? [];
  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      `Invalid Ecoplantix status transition: ${existing.status} -> ${nextStatus}`,
      400
    );
  }

  const needsRx =
    Boolean(existing.prescriptionId) ||
    existing.items.some((i) => i.medicine.requiresPrescription);

  if (needsRx && ECO_DISPATCH_STATUSES.has(nextStatus)) {
    if (!existing.prescription || existing.prescription.status !== 'APPROVED') {
      throw new AppError(
        'Cannot dispatch Ecoplantix order: prescription is not APPROVED',
        403
      );
    }
  }

  const updated = await db.ecoplantixOrder.update({
    where: { id: orderId },
    data: {
      status: nextStatus,
      ...(input.trackingNumber !== undefined
        ? { trackingNumber: input.trackingNumber }
        : {}),
      ...(input.courierPartner !== undefined
        ? { courierPartner: input.courierPartner }
        : {}),
      ...(input.dispatchNotes !== undefined
        ? { dispatchNotes: input.dispatchNotes }
        : {}),
    },
  });
  return updated;
}
