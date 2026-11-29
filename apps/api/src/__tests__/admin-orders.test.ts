import { describe, expect, it } from 'bun:test';
import jwt from 'jsonwebtoken';
import { Role } from '@bijjam/db';
import { env } from '../config/env';
import { createApp } from '../app';
import {
  listAdminOrders,
  updateAdminOrderStatus,
} from '../modules/shared/admin-orders.service';

async function requestApp(path: string, options: RequestInit = {}) {
  const app = createApp();
  const server = app.listen(0);
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  try {
    const res = await fetch(`http://127.0.0.1:${port}${path}`, options);
    const body = await res.json();
    return { status: res.status, body };
  } finally {
    server.close();
  }
}

describe('Admin Order Fulfillment & Dispatch', () => {
  const customerToken = jwt.sign(
    { userId: 'u-cust', email: 'c@test.com', role: Role.CUSTOMER },
    env.JWT_SECRET
  );

  it('rejects CUSTOMER from accessing /api/admin/orders (RBAC)', async () => {
    const res = await requestApp('/api/admin/orders', {
      headers: {
        Authorization: `Bearer ${customerToken}`,
        'x-store-domain': 'ORGANIC',
      },
    });
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Forbidden');
  });

  it('lists both ORG- and ECO- orders with unified counts and customer/batch details', async () => {
    const now = new Date();
    const fakeDb = {
      organicOrder: {
        findMany: async () => [
          {
            id: 'ord-org-12345678',
            userId: 'u-1',
            status: 'CONFIRMED',
            subtotalPaise: 95000,
            discountPaise: 0,
            shippingPaise: 0,
            totalPaise: 95000,
            couponCode: null,
            deliverySlot: 'Morning (7:00 AM – 10:00 AM)',
            trackingNumber: null,
            courierPartner: null,
            dispatchNotes: null,
            shippingAddressId: 'addr-1',
            createdAt: now,
            user: { id: 'u-1', fullName: 'Aarav Rao', email: 'aarav@test.com' },
            items: [
              {
                id: 'oi-1',
                quantity: 1,
                pricePaise: 95000,
                variant: {
                  weightLabel: '300g',
                  sku: 'GHEE-300G',
                  product: { id: 'org-ghee', name: 'A2 Gir Cow Ghee' },
                },
              },
            ],
          },
        ],
      },
      ecoplantixOrder: {
        findMany: async () => [
          {
            id: 'ord-eco-87654321',
            userId: 'u-1',
            prescriptionId: 'rx-1',
            status: 'CONFIRMED',
            subtotalPaise: 65000,
            discountPaise: 0,
            shippingPaise: 0,
            totalPaise: 65000,
            trackingNumber: null,
            courierPartner: null,
            dispatchNotes: null,
            shippingAddressId: 'addr-1',
            createdAt: now,
            user: { id: 'u-1', fullName: 'Aarav Rao', email: 'aarav@test.com' },
            prescription: {
              id: 'rx-1',
              status: 'APPROVED',
              imageUrl: 'r2://rx-1.jpg',
              notes: 'Verified',
            },
            items: [
              {
                id: 'ei-1',
                quantity: 2,
                pricePaise: 65000,
                medicine: {
                  id: 'med-liver-rx',
                  name: 'Herbal Liver Support Syrup',
                  requiresPrescription: true,
                },
                batchAllocations: [
                  {
                    quantity: 2,
                    batch: {
                      batchNumber: 'LIV-B1',
                      expiryDate: new Date(now.getTime() + 90 * 86400000),
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
      address: {
        findMany: async () => [
          {
            id: 'addr-1',
            fullName: 'Aarav Rao',
            phone: '9876543210',
            addressLine1: '12 Farm Lane',
            addressLine2: null,
            city: 'Pune',
            state: 'MH',
            postalCode: '411001',
            country: 'India',
          },
        ],
      },
      payment: {
        findMany: async () => [
          { orderId: 'ord-org-12345678', status: 'SUCCESS' },
          { orderId: 'ord-eco-87654321', status: 'SUCCESS' },
        ],
      },
    } as unknown as Parameters<typeof listAdminOrders>[1];

    const result = await listAdminOrders({ domain: 'ALL' }, fakeDb);
    expect(result.counts.all).toBe(2);
    expect(result.counts.organic).toBe(1);
    expect(result.counts.ecoplantix).toBe(1);
    expect(result.orders.map((o) => o.orderNumber)).toEqual([
      'ORG-12345678',
      'ECO-87654321',
    ]);
    expect(result.orders[1].items[0].batchAllocations?.[0].batchNumber).toBe('LIV-B1');
  });

  it('advances Organic order status and saves tracking metadata', async () => {
    let savedUpdate: Record<string, unknown> | null = null;
    const fakeDb = {
      organicOrder: {
        findUnique: async () => ({ id: 'ord-org-1', status: 'PACKED' }),
        update: async (args: { data: Record<string, unknown> }) => {
          savedUpdate = args.data;
          return { id: 'ord-org-1', ...args.data };
        },
      },
    } as unknown as Parameters<typeof updateAdminOrderStatus>[3];

    const updated = await updateAdminOrderStatus(
      'ORGANIC',
      'ord-org-1',
      {
        status: 'OUT_FOR_DELIVERY',
        trackingNumber: 'BD-9901',
        courierPartner: 'BlueDart',
      },
      fakeDb
    );

    expect(updated.status).toBe('OUT_FOR_DELIVERY');
    expect(savedUpdate).toEqual({
      status: 'OUT_FOR_DELIVERY',
      trackingNumber: 'BD-9901',
      courierPartner: 'BlueDart',
    });
  });

  it('blocks dispatching an Ecoplantix order with an unapproved prescription', async () => {
    const fakeDb = {
      ecoplantixOrder: {
        findUnique: async () => ({
          id: 'ord-eco-1',
          status: 'CONFIRMED',
          prescriptionId: 'rx-pending',
          prescription: { id: 'rx-pending', status: 'PENDING_REVIEW' },
          items: [{ medicine: { requiresPrescription: true } }],
        }),
      },
    } as unknown as Parameters<typeof updateAdminOrderStatus>[3];

    await expect(
      updateAdminOrderStatus(
        'ECOPLANTIX',
        'ord-eco-1',
        { status: 'DISPENSED' },
        fakeDb
      )
    ).rejects.toThrow('prescription is not APPROVED');
  });
});
