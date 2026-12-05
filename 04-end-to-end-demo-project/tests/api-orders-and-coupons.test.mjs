import assert from 'node:assert/strict';
import test from 'node:test';
import {
  countOrdersByCart,
  createDatabase,
  getLedgerEntries,
  getStock,
  reconcileInventory,
  seedDefaultData,
  upsertProduct,
} from '../app/db.mjs';
import { signWebhookPayload } from '../app/order-service.mjs';
import { createAppServer } from '../app/server.mjs';

const FIXED_NOW = new Date('2026-06-15T10:00:00.000Z');
const WEBHOOK_SECRET = 'test-wallet-abc-secret';

async function startTestContext(t, { now = FIXED_NOW } = {}) {
  const db = createDatabase(':memory:');
  seedDefaultData(db);
  const server = createAppServer(db, {
    webhookSecret: WEBHOOK_SECRET,
    nowProvider: () => now,
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  });

  return { db, baseUrl };
}

test('API happy path: create order, verify stock & owner retrieval, verify read-only QA oracle', async (t) => {
  const { db, baseUrl } = await startTestContext(t);

  const createRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-alice',
      'Idempotency-Key': 'idem-happy-1',
    },
    body: JSON.stringify({
      cartId: 'cart-alice-1',
      items: [{ sku: 'SKU-KEYBOARD', qty: 2 }],
      couponCode: 'SAVE10',
    }),
  });

  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.replayed, false);
  assert.equal(created.order.subtotalCents, 50000);
  assert.equal(created.order.discountCents, 5000);
  assert.equal(created.order.totalCents, 45000);
  assert.equal(created.order.status, 'PENDING');
  assert.equal(getStock(db, 'SKU-KEYBOARD'), 8);

  const getRes = await fetch(`${baseUrl}/api/orders/${created.order.id}`, {
    headers: { Authorization: 'Bearer buyer-alice' },
  });
  assert.equal(getRes.status, 200);
  const fetched = await getRes.json();
  assert.equal(fetched.order.id, created.order.id);

  // QA Oracle requires read-only header and rejects mutations
  const forbiddenOracle = await fetch(`${baseUrl}/qa/oracle/summary`);
  assert.equal(forbiddenOracle.status, 403);

  const mutateOracle = await fetch(`${baseUrl}/qa/oracle/summary`, {
    method: 'POST',
    headers: { 'X-QA-Role': 'read-only' },
  });
  assert.equal(mutateOracle.status, 405);

  const oracleRes = await fetch(`${baseUrl}/qa/oracle/summary`, {
    headers: { 'X-QA-Role': 'read-only' },
  });
  assert.equal(oracleRes.status, 200);
  const oracle = await oracleRes.json();
  assert.equal(oracle.totalOrders, 1);
  assert.equal(oracle.reconciliation.balanced, true);
});

test('AuthN & AuthZ: rejects missing Bearer token (401) and cross-buyer order access (403)', async (t) => {
  const { baseUrl } = await startTestContext(t);

  const unauthRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-unauth' },
    body: JSON.stringify({ cartId: 'c1', items: [{ sku: 'SKU-MOUSE', qty: 1 }] }),
  });
  assert.equal(unauthRes.status, 401);

  const aliceOrderRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-alice',
      'Idempotency-Key': 'idem-alice-owned',
    },
    body: JSON.stringify({ cartId: 'c-alice', items: [{ sku: 'SKU-MOUSE', qty: 1 }] }),
  });
  const { order } = await aliceOrderRes.json();

  const bobReadRes = await fetch(`${baseUrl}/api/orders/${order.id}`, {
    headers: { Authorization: 'Bearer buyer-bob' },
  });
  assert.equal(bobReadRes.status, 403);
  const errBody = await bobReadRes.json();
  assert.equal(errBody.code, 'FORBIDDEN');
});

test('Coupon 3-Value BVA: min subtotal (49999 / 50000 / 50001), cap boundary, and expired coupon', async (t) => {
  const { db, baseUrl } = await startTestContext(t);

  // Seed exact-price items to exercise strict 3-value boundaries
  upsertProduct(db, { sku: 'SKU-BVA-BELOW', name: 'BVA Below Min', priceCents: 49999, stock: 5 });
  upsertProduct(db, { sku: 'SKU-BVA-EXACT', name: 'BVA Exact Min', priceCents: 50000, stock: 5 });
  upsertProduct(db, { sku: 'SKU-BVA-ABOVE', name: 'BVA Above Min', priceCents: 50001, stock: 5 });
  upsertProduct(db, { sku: 'SKU-CAP-BELOW', name: 'Cap Below', priceCents: 249990, stock: 5 });
  upsertProduct(db, { sku: 'SKU-CAP-EXACT', name: 'Cap Exact', priceCents: 250000, stock: 5 });
  upsertProduct(db, { sku: 'SKU-CAP-ABOVE', name: 'Cap Above', priceCents: 300000, stock: 5 });

  async function place(sku, couponCode, key) {
    return fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer buyer-bva',
        'Idempotency-Key': key,
      },
      body: JSON.stringify({ cartId: `cart-${key}`, items: [{ sku, qty: 1 }], couponCode }),
    });
  }

  // min_subtotal - 1 (49999) -> rejected
  const belowMin = await place('SKU-BVA-BELOW', 'SAVE10', 'bva-min-1');
  assert.equal(belowMin.status, 400);
  assert.equal((await belowMin.json()).code, 'COUPON_MIN_NOT_MET');
  assert.equal(getStock(db, 'SKU-BVA-BELOW'), 5);

  // min_subtotal (50000) -> accepted, 10% = 5000
  const exactMin = await place('SKU-BVA-EXACT', 'SAVE10', 'bva-min-exact');
  assert.equal(exactMin.status, 201);
  const exactMinBody = await exactMin.json();
  assert.equal(exactMinBody.order.discountCents, 5000);
  assert.equal(exactMinBody.order.totalCents, 45000);

  // min_subtotal + 1 (50001) -> accepted, floor(5000.1) = 5000
  const aboveMin = await place('SKU-BVA-ABOVE', 'SAVE10', 'bva-min-plus1');
  assert.equal(aboveMin.status, 201);
  const aboveMinBody = await aboveMin.json();
  assert.equal(aboveMinBody.order.discountCents, 5000);
  assert.equal(aboveMinBody.order.totalCents, 45001);

  // Cap boundary: 249990 -> 24999; 250000 -> 25000; 300000 -> capped at 25000
  const belowCap = await (await place('SKU-CAP-BELOW', 'SAVE10', 'bva-cap-below')).json();
  assert.equal(belowCap.order.discountCents, 24999);

  const exactCap = await (await place('SKU-CAP-EXACT', 'SAVE10', 'bva-cap-exact')).json();
  assert.equal(exactCap.order.discountCents, 25000);

  const aboveCap = await (await place('SKU-CAP-ABOVE', 'SAVE10', 'bva-cap-above')).json();
  assert.equal(aboveCap.order.discountCents, 25000);
  assert.equal(aboveCap.order.totalCents, 275000);

  // Expired coupon rejected
  const expiredRes = await place('SKU-BVA-EXACT', 'EXPIRED50', 'bva-expired');
  assert.equal(expiredRes.status, 400);
  assert.equal((await expiredRes.json()).code, 'COUPON_EXPIRED');

  // FLAT5K valid boundary
  const flatRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-bva',
      'Idempotency-Key': 'bva-flat5k',
    },
    body: JSON.stringify({
      cartId: 'cart-flat',
      items: [{ sku: 'SKU-MOUSE', qty: 2 }],
      couponCode: 'FLAT5K',
    }),
  });
  assert.equal(flatRes.status, 201);
  const flatBody = await flatRes.json();
  assert.equal(flatBody.order.subtotalCents, 20000);
  assert.equal(flatBody.order.discountCents, 5000);
  assert.equal(flatBody.order.totalCents, 15000);
});

test('Idempotency: identical replay returns 200 without duplicate order; payload mismatch returns 409', async (t) => {
  const { db, baseUrl } = await startTestContext(t);

  const payload = {
    cartId: 'cart-idem-1',
    items: [{ sku: 'SKU-LAPTOP', qty: 1 }],
    couponCode: 'SAVE10',
  };

  const first = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-alice',
      'Idempotency-Key': 'idem-key-shared',
    },
    body: JSON.stringify(payload),
  });
  assert.equal(first.status, 201);
  const firstBody = await first.json();

  const replay = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-alice',
      'Idempotency-Key': 'idem-key-shared',
    },
    body: JSON.stringify(payload),
  });
  assert.equal(replay.status, 200);
  const replayBody = await replay.json();
  assert.equal(replayBody.replayed, true);
  assert.equal(replayBody.order.id, firstBody.order.id);
  assert.equal(countOrdersByCart(db, 'cart-idem-1'), 1);
  assert.equal(getStock(db, 'SKU-LAPTOP'), 4);

  const conflict = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-alice',
      'Idempotency-Key': 'idem-key-shared',
    },
    body: JSON.stringify({
      cartId: 'cart-idem-1',
      items: [{ sku: 'SKU-LAPTOP', qty: 2 }],
      couponCode: 'SAVE10',
    }),
  });
  assert.equal(conflict.status, 409);
  assert.equal((await conflict.json()).code, 'IDEMPOTENCY_CONFLICT');
});

test('Concurrency race: 2 parallel checkouts for last stock item allow exactly 1 winner and 0 oversell', async (t) => {
  const { db, baseUrl } = await startTestContext(t);
  upsertProduct(db, { sku: 'SKU-LAST-ONE', name: 'Limited Edition Item', priceCents: 30000, stock: 1 });

  const reqA = fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-race-a',
      'Idempotency-Key': 'race-key-a',
    },
    body: JSON.stringify({ cartId: 'cart-race-a', items: [{ sku: 'SKU-LAST-ONE', qty: 1 }] }),
  });

  const reqB = fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-race-b',
      'Idempotency-Key': 'race-key-b',
    },
    body: JSON.stringify({ cartId: 'cart-race-b', items: [{ sku: 'SKU-LAST-ONE', qty: 1 }] }),
  });

  const [resA, resB] = await Promise.all([reqA, reqB]);
  const statuses = [resA.status, resB.status].sort((a, b) => a - b);
  assert.deepEqual(statuses, [201, 409]);
  assert.equal(getStock(db, 'SKU-LAST-ONE'), 0);
  assert.equal(reconcileInventory(db).balanced, true);
});

test('Wallet ABC Webhook: HMAC verification, replay window, event deduplication, and invalid state transition', async (t) => {
  const { db, baseUrl } = await startTestContext(t);

  const createRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-pay',
      'Idempotency-Key': 'idem-pay-1',
    },
    body: JSON.stringify({ cartId: 'cart-pay-1', items: [{ sku: 'SKU-MOUSE', qty: 2 }] }),
  });
  const { order } = await createRes.json();
  const validTs = String(Math.floor(FIXED_NOW.getTime() / 1000));

  const confirmBody = JSON.stringify({
    eventId: 'evt-confirm-001',
    orderId: order.id,
    eventType: 'PAYMENT_CONFIRMED',
    paidAmountCents: order.totalCents,
  });

  // 1. Invalid signature -> 401
  const badSig = await fetch(`${baseUrl}/api/webhooks/wallet-abc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-wallet-timestamp': validTs,
      'x-wallet-signature': 'sha256=deadbeef',
    },
    body: confirmBody,
  });
  assert.equal(badSig.status, 401);
  assert.equal((await badSig.json()).code, 'INVALID_WEBHOOK_SIGNATURE');

  // 2. Stale timestamp (> 300s ago) -> 401
  const staleTs = String(Math.floor(FIXED_NOW.getTime() / 1000) - 600);
  const staleSig = signWebhookPayload({
    rawBody: confirmBody,
    timestamp: staleTs,
    secret: WEBHOOK_SECRET,
  });
  const staleRes = await fetch(`${baseUrl}/api/webhooks/wallet-abc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-wallet-timestamp': staleTs,
      'x-wallet-signature': staleSig,
    },
    body: confirmBody,
  });
  assert.equal(staleRes.status, 401);
  assert.equal((await staleRes.json()).code, 'STALE_WEBHOOK_TIMESTAMP');

  // 3. Valid HMAC -> 200 PENDING -> PAID
  const validSig = signWebhookPayload({
    rawBody: confirmBody,
    timestamp: validTs,
    secret: WEBHOOK_SECRET,
  });
  const okRes = await fetch(`${baseUrl}/api/webhooks/wallet-abc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-wallet-timestamp': validTs,
      'x-wallet-signature': validSig,
    },
    body: confirmBody,
  });
  assert.equal(okRes.status, 200);
  const okBody = await okRes.json();
  assert.equal(okBody.duplicate, false);
  assert.equal(okBody.orderStatus, 'PAID');

  // 4. Duplicate webhook replay -> 200 duplicate: true, no double ledger entry
  const dupRes = await fetch(`${baseUrl}/api/webhooks/wallet-abc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-wallet-timestamp': validTs,
      'x-wallet-signature': validSig,
    },
    body: confirmBody,
  });
  assert.equal(dupRes.status, 200);
  assert.equal((await dupRes.json()).duplicate, true);

  const ledger = getLedgerEntries(db, order.id);
  const paymentLogs = ledger.filter((e) => e.eventType === 'PAYMENT_CONFIRMED');
  assert.equal(paymentLogs.length, 1);

  // 5. Out-of-order transition: PAID -> CANCELLED with new eventId -> 409
  const cancelBody = JSON.stringify({
    eventId: 'evt-cancel-late-002',
    orderId: order.id,
    eventType: 'PAYMENT_CANCELLED',
  });
  const cancelSig = signWebhookPayload({
    rawBody: cancelBody,
    timestamp: validTs,
    secret: WEBHOOK_SECRET,
  });
  const invalidTransition = await fetch(`${baseUrl}/api/webhooks/wallet-abc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-wallet-timestamp': validTs,
      'x-wallet-signature': cancelSig,
    },
    body: cancelBody,
  });
  assert.equal(invalidTransition.status, 409);
  assert.equal((await invalidTransition.json()).code, 'INVALID_STATE_TRANSITION');
});
