import { prisma } from '@bijjam/db';
import { AppError } from '../../middleware/error-handler';

export interface EcoCheckoutItemInput {
  medicineId: string;
  quantity: number;
}

export async function checkoutEcoplantixOrder(
  userId: string,
  input: {
    shippingAddressId: string;
    prescriptionId?: string;
    items: EcoCheckoutItemInput[];
  },
  db: Pick<typeof prisma, '$transaction'> = prisma
) {
  if (input.items.length === 0) {
    throw new AppError('Order items cannot be empty', 400);
  }

  return db.$transaction(async (tx) => {
    const address = await tx.address.findFirst({
      where: { id: input.shippingAddressId, userId },
    });
    if (!address) {
      throw new AppError('Shipping address not found', 404);
    }

    const now = new Date();
    let subtotalPaise = 0;

    const preparedItems: Array<{
      medicineId: string;
      quantity: number;
      pricePaise: number;
      allocations: Array<{ batchId: string; quantity: number }>;
    }> = [];

    for (const item of input.items) {
      const medicine = await tx.medicine.findUnique({
        where: { id: item.medicineId },
      });
      if (!medicine) {
        throw new AppError(`Medicine ${item.medicineId} not found`, 404);
      }
      if (medicine.stockStatus !== 'IN_STOCK') {
        throw new AppError(
          `Medicine ${medicine.name} is ${medicine.stockStatus}`,
          400
        );
      }

      if (medicine.requiresPrescription) {
        if (!input.prescriptionId) {
          throw new AppError(
            `Prescription required for ${medicine.name}`,
            400
          );
        }
        const rx = await tx.prescription.findFirst({
          where: { id: input.prescriptionId, userId },
        });
        if (!rx) {
          throw new AppError('Prescription not found', 404);
        }
        if (rx.status !== 'APPROVED') {
          throw new AppError(
            `Prescription is ${rx.status}; pharmacist approval required`,
            403
          );
        }
      }

      // FEFO: First-Expired, First-Out (expiryDate ASC), never allocate expired batches
      const batches = await tx.medicineBatch.findMany({
        where: {
          medicineId: medicine.id,
          expiryDate: { gt: now },
          stockQuantity: { gt: 0 },
        },
        orderBy: { expiryDate: 'asc' },
      });

      let remaining = item.quantity;
      const allocations: Array<{ batchId: string; quantity: number }> = [];

      for (const batch of batches) {
        if (remaining <= 0) break;
        const take = Math.min(remaining, batch.stockQuantity);

        const updated = await tx.medicineBatch.updateMany({
          where: {
            id: batch.id,
            stockQuantity: { gte: take },
          },
          data: {
            stockQuantity: { decrement: take },
          },
        });

        if (updated.count === 0) {
          throw new AppError(
            `Concurrent stock conflict on batch ${batch.batchNumber}`,
            409
          );
        }

        allocations.push({ batchId: batch.id, quantity: take });
        remaining -= take;
      }

      if (remaining > 0) {
        throw new AppError(
          `Insufficient non-expired stock for ${medicine.name}`,
          409
        );
      }

      subtotalPaise += medicine.pricePaise * item.quantity;
      preparedItems.push({
        medicineId: medicine.id,
        quantity: item.quantity,
        pricePaise: medicine.pricePaise,
        allocations,
      });
    }

    const order = await tx.ecoplantixOrder.create({
      data: {
        userId,
        prescriptionId: input.prescriptionId,
        status: 'PENDING',
        subtotalPaise,
        discountPaise: 0,
        shippingPaise: 0,
        totalPaise: subtotalPaise,
        shippingAddressId: input.shippingAddressId,
        items: {
          create: preparedItems.map((pi) => ({
            medicineId: pi.medicineId,
            quantity: pi.quantity,
            pricePaise: pi.pricePaise,
            batchAllocations: {
              create: pi.allocations.map((a) => ({
                batchId: a.batchId,
                quantity: a.quantity,
              })),
            },
          })),
        },
      },
      include: {
        items: {
          include: { batchAllocations: true },
        },
      },
    });

    return order;
  });
}

export async function listEcoplantixOrders(userId: string) {
  return prisma.ecoplantixOrder.findMany({
    where: { userId },
    include: {
      prescription: { select: { id: true, status: true } },
      items: {
        include: {
          medicine: { select: { id: true, name: true } },
          batchAllocations: {
            include: { batch: { select: { batchNumber: true, expiryDate: true } } },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}
