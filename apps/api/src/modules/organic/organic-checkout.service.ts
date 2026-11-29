import { prisma } from '@bijjam/db';
import { AppError } from '../../middleware/error-handler';
import { getOrganicCartSummary } from './organic-cart.service';

export async function checkoutOrganicCart(
  userId: string,
  input: { shippingAddressId: string; couponCode?: string }
) {
  const address = await prisma.address.findFirst({
    where: { id: input.shippingAddressId, userId },
  });
  if (!address) {
    throw new AppError('Shipping address not found', 404);
  }

  const summary = await getOrganicCartSummary(userId);
  if (summary.items.length === 0) {
    throw new AppError('Cart is empty', 400);
  }

  return prisma.$transaction(async (tx) => {
    for (const item of summary.items) {
      if (item.variant.product.stockStatus !== 'IN_STOCK') {
        throw new AppError(
          `Product ${item.variant.product.name} is ${item.variant.product.stockStatus}`,
          400
        );
      }

      const updated = await tx.productVariant.updateMany({
        where: {
          id: item.variantId,
          stockQuantity: { gte: item.quantity },
        },
        data: {
          stockQuantity: { decrement: item.quantity },
        },
      });

      if (updated.count === 0) {
        throw new AppError(`Insufficient stock for SKU ${item.variant.sku}`, 409);
      }
    }

    let couponDiscountPaise = 0;
    let appliedCouponCode: string | undefined;

    if (input.couponCode) {
      const now = new Date();
      const coupon = await tx.coupon.findUnique({
        where: { code: input.couponCode },
      });

      if (
        !coupon ||
        !coupon.active ||
        coupon.startDate > now ||
        (coupon.endDate && coupon.endDate < now) ||
        (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) ||
        summary.subtotalPaise < coupon.minOrderPaise
      ) {
        throw new AppError('Invalid or inapplicable coupon', 400);
      }

      if (coupon.discountType === 'PERCENTAGE') {
        couponDiscountPaise = Math.round(
          (summary.subtotalPaise * coupon.discountValue) / 100
        );
        if (coupon.maxDiscountPaise !== null) {
          couponDiscountPaise = Math.min(couponDiscountPaise, coupon.maxDiscountPaise);
        }
      } else {
        couponDiscountPaise = coupon.discountValue;
      }

      await tx.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
      appliedCouponCode = coupon.code;
    }

    const totalDiscountPaise =
      summary.memberDiscountPaise + summary.tierDiscountPaise + couponDiscountPaise;
    const totalPaise =
      Math.max(0, summary.subtotalPaise - totalDiscountPaise) + summary.shippingPaise;

    const order = await tx.organicOrder.create({
      data: {
        userId,
        status: 'PENDING',
        subtotalPaise: summary.subtotalPaise,
        discountPaise: totalDiscountPaise,
        shippingPaise: summary.shippingPaise,
        totalPaise,
        couponCode: appliedCouponCode,
        shippingAddressId: input.shippingAddressId,
        items: {
          create: summary.items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
            pricePaise: item.variant.pricePaise,
          })),
        },
      },
      include: { items: true },
    });

    if (summary.cartId) {
      await tx.organicCartItem.deleteMany({
        where: { cartId: summary.cartId },
      });
    }

    return order;
  });
}

export async function listOrganicOrders(userId: string) {
  return prisma.organicOrder.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          variant: {
            include: { product: { select: { id: true, name: true } } },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}
