import { describe, expect, it } from 'bun:test';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { Role } from '@bijjam/db';
import { env } from '../config/env';
import { createApp } from '../app';

async function requestApp(
  path: string,
  options: RequestInit = {}
) {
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

describe('Checkpoint 3: Shared & Organic Modules', () => {
  it('blocks Organic routes on ECOPLANTIX domain', async () => {
    const res = await requestApp('/api/organic/products', {
      headers: { 'x-store-domain': 'ECOPLANTIX' },
    });
    expect(res.status).toBe(403);
    expect(res.body.error).toContain('ORGANIC');
  });

  it('validates Razorpay webhook signature', async () => {
    const res = await requestApp('/api/payments/razorpay/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpayOrderId: 'order_test_123',
        razorpayPaymentId: 'pay_test_123',
        razorpaySignature: 'invalid_sig',
      }),
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid Razorpay signature');
  });

  it('validates Zod input on auth register and cart items', async () => {
    const badReg = await requestApp('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '123', fullName: 'A' }),
    });
    expect(badReg.status).toBe(400);
    expect(badReg.body.error).toBe('Validation Error');

    const token = jwt.sign(
      { userId: 'u1', email: 'c@test.com', role: Role.CUSTOMER },
      env.JWT_SECRET
    );
    const badCart = await requestApp('/api/organic/cart/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-store-domain': 'ORGANIC',
      },
      body: JSON.stringify({ variantId: '', quantity: -1 }),
    });
    expect(badCart.status).toBe(400);
    expect(badCart.body.error).toBe('Validation Error');
  });

  it('computes valid Razorpay HMAC signature format', () => {
    const sig = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update('order_test_1|pay_test_1')
      .digest('hex');
    expect(sig).toHaveLength(64);
  });
});
