import { prisma } from '@bijjam/db';
import { CONSTANTS } from '@bijjam/core';
import { AppError } from '../../middleware/error-handler';
import { getActiveMembership } from '../shared/membership.service';

const STANDARD_SHIPPING_PAISE = 9900;

export async function getOrganicCartSummary(userId: string) {
  const cart = await prisma.organicCart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          variant: {
            include: { product: true },
          },
        },
      },
    },
  });

  const activeMembership = await getActiveMembership(userId);
  const hasMembership = Boolean(activeMembership);
  const memberDiscountPct = activeMembership?.membership.discountPct ?? CONSTANTS.MEMBER_DISCOUNT_PERCENT;

  const items = cart?.items ?? [];
  let subtotalPaise = 0;
  let memberDiscountPaise = 0;

  for (const item of items) {
    const lineBase = item.variant.pricePaise * item.quantity;
    subtotalPaise += lineBase;

    if (hasMembership) {
      const effectiveMemberUnit =
        item.variant.memberPricePaise ??
        Math.round((item.variant.pricePaise * (100 - memberDiscountPct)) / 100);
      memberDiscountPaise += (item.variant.pricePaise - effectiveMemberUnit) * item.quantity;
    }
  }

  const tierEligible = subtotalPaise >= CONSTANTS.TIER_DISCOUNT_THRESHOLD_PAISE;
  const tierDiscountPaise = tierEligible
    ? Math.round((subtotalPaise * CONSTANTS.TIER_DISCOUNT_PERCENT) / 100)
    : 0;

  const shippingPaise =
    subtotalPaise === 0 || subtotalPaise >= CONSTANTS.FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : STANDARD_SHIPPING_PAISE;

  const totalDiscountPaise = memberDiscountPaise + tierDiscountPaise;
  const totalPaise = Math.max(0, subtotalPaise - totalDiscountPaise) + shippingPaise;

  const amountToFreeShippingPaise = Math.max(
    0,
    CONSTANTS.FREE_SHIPPING_THRESHOLD_PAISE - subtotalPaise
  );
  const freeShippingProgressPct = Math.min(
    100,
    Math.round((subtotalPaise * 100) / CONSTANTS.FREE_SHIPPING_THRESHOLD_PAISE)
  );

  const amountToTierDiscountPaise = Math.max(
    0,
    CONSTANTS.TIER_DISCOUNT_THRESHOLD_PAISE - subtotalPaise
  );
  const tierDiscountProgressPct = Math.min(
    100,
    Math.round((subtotalPaise * 100) / CONSTANTS.TIER_DISCOUNT_THRESHOLD_PAISE)
  );

  return {
    cartId: cart?.id ?? null,
    items,
    hasMembership,
    subtotalPaise,
    memberDiscountPaise,
    tierDiscountPaise,
    shippingPaise,
    totalPaise,
    gamification: {
      freeShippingThresholdPaise: CONSTANTS.FREE_SHIPPING_THRESHOLD_PAISE,
      amountToFreeShippingPaise,
      freeShippingProgressPct,
      tierDiscountThresholdPaise: CONSTANTS.TIER_DISCOUNT_THRESHOLD_PAISE,
      amountToTierDiscountPaise,
      tierDiscountProgressPct,
    },
  };
}

export async function upsertCartItem(
  userId: string,
  variantId: string,
  quantity: number
) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { product: true },
  });
  if (!variant) {
    throw new AppError('Product variant not found', 404);
  }
  if (variant.product.stockStatus !== 'IN_STOCK') {
    throw new AppError(`Product is ${variant.product.stockStatus}`, 400);
  }
  if (quantity > variant.stockQuantity) {
    throw new AppError('Insufficient stock', 409);
  }

  const cart = await prisma.organicCart.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });

  if (quantity <= 0) {
    await prisma.organicCartItem.deleteMany({
      where: { cartId: cart.id, variantId },
    });
  } else {
    await prisma.organicCartItem.upsert({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
      create: { cartId: cart.id, variantId, quantity },
      update: { quantity },
    });
  }

  return getOrganicCartSummary(userId);
}

export async function removeCartItem(userId: string, variantId: string) {
  const cart = await prisma.organicCart.findUnique({ where: { userId } });
  if (cart) {
    await prisma.organicCartItem.deleteMany({
      where: { cartId: cart.id, variantId },
    });
  }
  return getOrganicCartSummary(userId);
}
