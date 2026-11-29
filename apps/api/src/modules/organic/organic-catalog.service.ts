import { prisma } from '@bijjam/db';
import { redis } from '@bijjam/core';
import { AppError } from '../../middleware/error-handler';

export async function listOrganicProducts(filters: {
  category?: string;
  concern?: string;
}) {
  const cacheKey = `organic:products:${filters.category ?? 'all'}:${filters.concern ?? 'all'}`;

  return redis.getOrSet(cacheKey, 120, async () => {
    const products = await prisma.organicProduct.findMany({
      where: {
        ...(filters.category
          ? {
              category: {
                OR: [{ id: filters.category }, { name: filters.category }],
              },
            }
          : {}),
        ...(filters.concern ? { concernTags: { has: filters.concern } } : {}),
      },
      include: {
        category: true,
        variants: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return products.map((p) => ({
      ...p,
      isPreLaunch: p.stockStatus === 'PRE_LAUNCH',
    }));
  });
}

export async function getOrganicProductById(id: string) {
  const cacheKey = `organic:product:${id}`;

  const product = await redis.getOrSet(cacheKey, 120, async () => {
    return prisma.organicProduct.findUnique({
      where: { id },
      include: { category: true, variants: true },
    });
  });

  if (!product) {
    throw new AppError('Organic product not found', 404);
  }

  return {
    ...product,
    isPreLaunch: product.stockStatus === 'PRE_LAUNCH',
  };
}

export async function updateOrganicProductStockStatus(
  id: string,
  stockStatus: 'IN_STOCK' | 'PRE_LAUNCH' | 'OUT_OF_STOCK'
) {
  const existing = await prisma.organicProduct.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Organic product not found', 404);
  }
  const updated = await prisma.organicProduct.update({
    where: { id },
    data: { stockStatus },
    include: { category: true, variants: true },
  });
  await redis.del('organic:products:all:all', `organic:product:${id}`);
  return { ...updated, isPreLaunch: updated.stockStatus === 'PRE_LAUNCH' };
}
