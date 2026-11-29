import assert from 'node:assert/strict';

const BASE_URL = process.env.API_URL || 'http://localhost:4000';

async function api(
  path: string,
  options: {
    method?: string;
    token?: string;
    domain?: 'ORGANIC' | 'ECOPLANTIX';
    body?: unknown;
  } = {}
) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.domain) headers['x-store-domain'] = options.domain;

  const res = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function run() {
  console.log(`Running E2E smoke test against ${BASE_URL}...`);

  // 1. Login as ananya@example.com
  const loginRes = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'ananya@example.com', password: 'Password123!' },
  });
  assert.equal(loginRes.status, 200, `Login failed: ${JSON.stringify(loginRes.data)}`);
  const customerToken = loginRes.data.token as string;
  assert.ok(customerToken, 'Expected JWT token for Ananya');
  console.log('1. Customer login OK');

  // Fetch Ananya's default address
  const addrRes = await api('/api/addresses', { token: customerToken });
  assert.equal(addrRes.status, 200);
  const addressId = addrRes.data.addresses[0]?.id as string;
  assert.ok(addressId, 'Expected seeded Hyderabad address');

  // 2. GET /api/organic/products
  const prodRes = await api('/api/organic/products', { domain: 'ORGANIC' });
  assert.equal(prodRes.status, 200);
  assert.ok(prodRes.data.products.length >= 6, 'Expected at least 6 organic products');
  const ghee = prodRes.data.products.find((p: { id: string }) => p.id === 'org-ghee');
  const ragi = prodRes.data.products.find((p: { id: string }) => p.id === 'org-ragi');
  const ghee1kg = ghee.variants.find((v: { sku: string }) => v.sku === 'GHEE-1KG');
  const ragi500g = ragi.variants.find((v: { sku: string }) => v.sku === 'RAGI-500G');
  const initialGheeStock = ghee1kg.stockQuantity as number;
  console.log('2. Organic catalog OK (6+ products)');

  // 3. Add items to Organic Cart (295000 + 22000 = 317000 paise >= 300000)
  await api('/api/organic/cart/items', {
    method: 'POST',
    token: customerToken,
    domain: 'ORGANIC',
    body: { variantId: ghee1kg.id, quantity: 1 },
  });
  const cartRes = await api('/api/organic/cart/items', {
    method: 'POST',
    token: customerToken,
    domain: 'ORGANIC',
    body: { variantId: ragi500g.id, quantity: 1 },
  });
  assert.equal(cartRes.status, 200);
  assert.equal(cartRes.data.shippingPaise, 0, 'Expected free shipping >= ₹1499');
  assert.equal(cartRes.data.gamification.freeShippingProgressPct, 100);
  assert.equal(cartRes.data.gamification.tierDiscountProgressPct, 100);
  assert.ok(cartRes.data.tierDiscountPaise > 0, 'Expected 10% tier discount >= ₹3000');
  console.log('3. Organic cart gamification & tier discount OK');

  // 4. Complete Organic Checkout with TBIF10 coupon
  const orgCheckout = await api('/api/organic/checkout', {
    method: 'POST',
    token: customerToken,
    domain: 'ORGANIC',
    body: { shippingAddressId: addressId, couponCode: 'TBIF10' },
  });
  assert.equal(orgCheckout.status, 201, `Organic checkout failed: ${JSON.stringify(orgCheckout.data)}`);
  assert.equal(orgCheckout.data.order.couponCode, 'TBIF10');

  const prodAfter = await api('/api/organic/products/org-ghee', { domain: 'ORGANIC' });
  const ghee1kgAfter = prodAfter.data.product.variants.find(
    (v: { sku: string }) => v.sku === 'GHEE-1KG'
  );
  // Note: product detail may be cached for 120s if previously fetched; we didn't fetch /org-ghee before checkout
  assert.equal(ghee1kgAfter.stockQuantity, initialGheeStock - 1, 'Expected stock decrement');
  console.log('4. Organic checkout & stock decrement OK');

  // 5. Switch to ECOPLANTIX: Rx medicine blocks without approved prescription
  const blockedRx = await api('/api/ecoplantix/checkout', {
    method: 'POST',
    token: customerToken,
    domain: 'ECOPLANTIX',
    body: {
      shippingAddressId: addressId,
      items: [{ medicineId: 'med-liver-rx', quantity: 2 }],
    },
  });
  assert.equal(blockedRx.status, 400, 'Expected 400 when prescription is missing');

  // Upload prescription
  const uploadRx = await api('/api/ecoplantix/prescriptions', {
    method: 'POST',
    token: customerToken,
    domain: 'ECOPLANTIX',
    body: { imageUrl: 'r2://prescriptions/ananya-rx-001.jpg' },
  });
  assert.equal(uploadRx.status, 201);
  const rxId = uploadRx.data.prescription.id as string;

  // Login as pharmacist & approve
  const pharmLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'pharmacist@ecoplantix.com', password: 'Password123!' },
  });
  assert.equal(pharmLogin.status, 200);
  const pharmToken = pharmLogin.data.token as string;

  const approveRx = await api(`/api/ecoplantix/prescriptions/${rxId}/review`, {
    method: 'PATCH',
    token: pharmToken,
    domain: 'ECOPLANTIX',
    body: { status: 'APPROVED', notes: 'Verified dosage' },
  });
  assert.equal(approveRx.status, 200);
  assert.equal(approveRx.data.prescription.status, 'APPROVED');

  // Complete Ecoplantix checkout & verify FEFO picks early batch, skips expired
  const ecoCheckout = await api('/api/ecoplantix/checkout', {
    method: 'POST',
    token: customerToken,
    domain: 'ECOPLANTIX',
    body: {
      shippingAddressId: addressId,
      prescriptionId: rxId,
      items: [{ medicineId: 'med-liver-rx', quantity: 2 }],
    },
  });
  assert.equal(ecoCheckout.status, 201, `Eco checkout failed: ${JSON.stringify(ecoCheckout.data)}`);
  const allocations = ecoCheckout.data.order.items[0].batchAllocations as Array<{
    batchId: string;
    quantity: number;
  }>;
  assert.equal(allocations[0].batchId, 'med-liver-rx-batch-early');
  assert.equal(allocations[0].quantity, 2);
  console.log('5. Ecoplantix Rx approval & FEFO batch allocation OK');

  console.log('ALL E2E SMOKE TEST ASSERTIONS PASSED!');
}

run().catch((err) => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
