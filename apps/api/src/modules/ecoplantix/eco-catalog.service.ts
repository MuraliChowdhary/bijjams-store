import { prisma } from '@bijjam/db';
import { redis } from '@bijjam/core';
import { AppError } from '../../middleware/error-handler';

export async function listMedicines(filters: { requiresPrescription?: boolean }) {
  const cacheKey = `ecoplantix:medicines:${filters.requiresPrescription ?? 'all'}`;

  return redis.getOrSet(cacheKey, 120, async () => {
    const medicines = await prisma.medicine.findMany({
      where: {
        ...(filters.requiresPrescription !== undefined
          ? { requiresPrescription: filters.requiresPrescription }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    return medicines.map((m) => ({
      ...m,
      isPreLaunch: m.stockStatus === 'PRE_LAUNCH',
    }));
  });
}

export async function getMedicineById(id: string) {
  const medicine = await prisma.medicine.findUnique({
    where: { id },
    include: {
      batches: {
        where: {
          expiryDate: { gt: new Date() },
          stockQuantity: { gt: 0 },
        },
        orderBy: { expiryDate: 'asc' },
      },
    },
  });

  if (!medicine) {
    throw new AppError('Medicine not found', 404);
  }

  return {
    ...medicine,
    isPreLaunch: medicine.stockStatus === 'PRE_LAUNCH',
  };
}
