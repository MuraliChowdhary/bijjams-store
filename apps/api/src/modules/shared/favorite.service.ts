import { prisma } from '@bijjam/db';
import { Domain } from '@bijjam/core';

export async function listUserFavorites(userId: string) {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  const organicIds = favorites
    .filter((f) => f.domain === Domain.ORGANIC)
    .map((f) => f.itemId);
  const ecoplantixIds = favorites
    .filter((f) => f.domain === Domain.ECOPLANTIX)
    .map((f) => f.itemId);

  const [organicProducts, medicines] = await Promise.all([
    organicIds.length > 0
      ? prisma.organicProduct.findMany({
          where: { id: { in: organicIds } },
          include: { category: true, variants: true },
        })
      : Promise.resolve([]),
    ecoplantixIds.length > 0
      ? prisma.medicine.findMany({
          where: { id: { in: ecoplantixIds } },
        })
      : Promise.resolve([]),
  ]);

  return {
    favorites,
    organicIds,
    ecoplantixIds,
    organicProducts: organicProducts.map((p) => ({
      ...p,
      isPreLaunch: p.stockStatus === 'PRE_LAUNCH',
    })),
    medicines: medicines.map((m) => ({
      ...m,
      isPreLaunch: m.stockStatus === 'PRE_LAUNCH',
    })),
  };
}

export async function toggleFavorite(
  userId: string,
  domain: Domain,
  itemId: string
) {
  const existing = await prisma.favorite.findUnique({
    where: {
      userId_domain_itemId: {
        userId,
        domain,
        itemId,
      },
    },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return { favorited: false, domain, itemId };
  }

  await prisma.favorite.create({
    data: { userId, domain, itemId },
  });
  return { favorited: true, domain, itemId };
}

export async function removeFavorite(
  userId: string,
  domain: Domain,
  itemId: string
) {
  await prisma.favorite.deleteMany({
    where: { userId, domain, itemId },
  });
  return { deleted: true, domain, itemId };
}
