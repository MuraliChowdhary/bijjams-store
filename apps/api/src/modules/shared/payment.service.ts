import crypto from 'node:crypto';
import { prisma } from '@bijjam/db';
import { Domain } from '@bijjam/core';
import { env } from '../../config/env';
import { AppError } from '../../middleware/error-handler';

export async function createRazorpayTestOrder(input: {
  orderId: string;
  domain: Domain;
  amountPaise: number;
}) {
  if (input.amountPaise <= 0) {
    throw new AppError('Amount must be positive', 400);
  }

  const razorpayOrderId = `order_test_${crypto.randomBytes(8).toString('hex')}`;

  return prisma.payment.create({
    data: {
      orderId: input.orderId,
      domain: input.domain,
      razorpayOrderId,
      amountPaise: input.amountPaise,
      status: 'PENDING',
    },
  });
}

export async function handleRazorpayWebhook(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const expectedSignature = crypto
    .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest('hex');

  if (expectedSignature !== input.razorpaySignature) {
    throw new AppError('Invalid Razorpay signature', 400);
  }

  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: input.razorpayOrderId },
  });
  if (!payment) {
    throw new AppError('Payment record not found', 404);
  }

  return prisma.payment.update({
    where: { id: payment.id },
    data: {
      razorpayPaymentId: input.razorpayPaymentId,
      razorpaySignature: input.razorpaySignature,
      status: 'SUCCESS',
    },
  });
}
