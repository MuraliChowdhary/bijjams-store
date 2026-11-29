import { describe, expect, it } from 'bun:test';
import jwt from 'jsonwebtoken';
import { Role } from '@bijjam/db';
import { env } from '../config/env';
import { createApp } from '../app';
import { checkoutEcoplantixOrder } from '../modules/ecoplantix/eco-checkout.service';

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

describe('Checkpoint 4: Ecoplantix Module & Isolation', () => {
  const customerToken = jwt.sign(
    { userId: 'u-cust', email: 'c@test.com', role: Role.CUSTOMER },
    env.JWT_SECRET
  );

  it('blocks Ecoplantix routes on ORGANIC domain (cross-domain isolation)', async () => {
    const res = await requestApp('/api/ecoplantix/medicines', {
      headers: { 'x-store-domain': 'ORGANIC' },
    });
    expect(res.status).toBe(403);
    expect(res.body.error).toContain('ECOPLANTIX');
  });

  it('rejects CUSTOMER from reviewing prescriptions (RBAC)', async () => {
    const res = await requestApp('/api/ecoplantix/prescriptions/rx-1/review', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
        'x-store-domain': 'ECOPLANTIX',
      },
      body: JSON.stringify({ status: 'APPROVED' }),
    });
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Forbidden');
  });

  it('rejects unapproved prescription during Ecoplantix checkout', async () => {
    const fakeDb = {
      $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          address: {
            findFirst: async () => ({ id: 'addr-1', userId: 'u-cust' }),
          },
          medicine: {
            findUnique: async () => ({
              id: 'med-rx',
              name: 'Ashwagandha Rx',
              stockStatus: 'IN_STOCK',
              requiresPrescription: true,
              pricePaise: 50000,
            }),
          },
          prescription: {
            findFirst: async () => ({
              id: 'rx-1',
              userId: 'u-cust',
              status: 'PENDING_REVIEW',
            }),
          },
        }),
    };

    await expect(
      checkoutEcoplantixOrder(
        'u-cust',
        {
          shippingAddressId: 'addr-1',
          prescriptionId: 'rx-1',
          items: [{ medicineId: 'med-rx', quantity: 1 }],
        },
        fakeDb as never
      )
    ).rejects.toThrow('pharmacist approval required');
  });

  it('allocates batches in FEFO order and rejects concurrent stock race conditions', async () => {
    const allocatedBatches: Array<{ batchId: string; quantity: number }> = [];

    const fakeDbFefo = {
      $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          address: {
            findFirst: async () => ({ id: 'addr-1', userId: 'u-cust' }),
          },
          medicine: {
            findUnique: async () => ({
              id: 'med-1',
              name: 'Tulsi Drops',
              stockStatus: 'IN_STOCK',
              requiresPrescription: false,
              pricePaise: 25000,
            }),
          },
          medicineBatch: {
            findMany: async () => [
              { id: 'batch-early', batchNumber: 'B1', stockQuantity: 2 },
              { id: 'batch-late', batchNumber: 'B2', stockQuantity: 5 },
            ],
            updateMany: async () => ({ count: 1 }),
          },
          ecoplantixOrder: {
            create: async (args: {
              data: {
                items: {
                  create: Array<{
                    batchAllocations: {
                      create: Array<{ batchId: string; quantity: number }>;
                    };
                  }>;
                };
              };
            }) => {
              allocatedBatches.push(
                ...args.data.items.create[0].batchAllocations.create
              );
              return { id: 'order-1', ...args.data };
            },
          },
        }),
    };

    await checkoutEcoplantixOrder(
      'u-cust',
      {
        shippingAddressId: 'addr-1',
        items: [{ medicineId: 'med-1', quantity: 4 }],
      },
      fakeDbFefo as never
    );

    expect(allocatedBatches).toEqual([
      { batchId: 'batch-early', quantity: 2 },
      { batchId: 'batch-late', quantity: 2 },
    ]);

    const fakeDbRace = {
      $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          address: {
            findFirst: async () => ({ id: 'addr-1', userId: 'u-cust' }),
          },
          medicine: {
            findUnique: async () => ({
              id: 'med-1',
              name: 'Tulsi Drops',
              stockStatus: 'IN_STOCK',
              requiresPrescription: false,
              pricePaise: 25000,
            }),
          },
          medicineBatch: {
            findMany: async () => [
              { id: 'batch-early', batchNumber: 'B1', stockQuantity: 2 },
            ],
            updateMany: async () => ({ count: 0 }),
          },
        }),
    };

    await expect(
      checkoutEcoplantixOrder(
        'u-cust',
        {
          shippingAddressId: 'addr-1',
          items: [{ medicineId: 'med-1', quantity: 2 }],
        },
        fakeDbRace as never
      )
    ).rejects.toThrow('Concurrent stock conflict');
  });
});
