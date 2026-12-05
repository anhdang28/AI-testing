import assert from 'node:assert/strict';
import test from 'node:test';
import {
  countOrdersByCart,
  createDatabase,
  getLedgerEntries,
  getStock,
  reconcileInventory,
  seedDefaultData,
} from '../app/db.mjs';
import {
  DomainError,
  createOrder,
  handlePaymentWebhook,
  signWebhookPayload,
} from '../app/order-service.mjs';

const FIXED_NOW = new Date('2026-06-15T10:00:00.000Z');
const SECRET = 'db-oracle-secret';

function createFreshDb(t) {
  const db = createDatabase(':memory:');
  seedDefaultData(db);
  t.after(() => db.close());
  return db;
}

test('SQLite DDL integrity: CHECK, FOREIGN KEY, and UNIQUE constraints block corrupted writes', (t) => {
  const db = createFreshDb(t);

  // CHECK(stock >= 0) prevents negative inventory even on raw SQL writes
  assert.throws(
    () => db.prepare("UPDATE products SET stock = -1 WHERE sku = 'SKU-LAPTOP'").run(),
    /CHECK constraint failed/
  );

  // CHECK(total_cents >= 0) prevents negative order totals
  assert.throws(
    () =>
      db
        .prepare(`
          INSERT INTO orders (
            id, buyer_id, cart_id, status, items_json, coupon_code,
            subtotal_cents, discount_cents, total_cents, created_at, updated_at
          ) VALUES ('ORD-BAD', 'buyer-1', 'c-1', 'PENDING', '[]', NULL, 1000, 0, -50, '2026-06-15T00:00:00Z', '2026-06-15T00:00:00Z')
        `)
        .run(),
    /CHECK constraint failed/
  );

  // FOREIGN KEY prevents orphan audit_ledger rows
  assert.throws(
    () =>
      db
        .prepare(`
          INSERT INTO audit_ledger (event_type, order_id, actor_id, amount_cents, metadata_json, created_at)
          VALUES ('ORDER_CREATED', 'ORD-NON-EXISTENT', 'buyer-1', 1000, '{}', '2026-06-15T00:00:00Z')
        `)
        .run(),
    /FOREIGN KEY constraint failed/
  );

  // UNIQUE constraint on idempotency_keys.order_id blocks double mapping
  const { order } = createOrder(
    db,
    {
      buyerId: 'buyer-db-1',
      cartId: 'cart-db-1',
      items: [{ sku: 'SKU-MOUSE', qty: 1 }],
      idempotencyKey: 'idem-unique-1',
    },
    { now: FIXED_NOW }
  );

  assert.throws(
    () =>
      db
        .prepare(`
          INSERT INTO idempotency_keys (idempotency_key, buyer_id, request_hash, order_id, created_at)
          VALUES ('idem-unique-2', 'buyer-db-1', 'hash-other', ?, '2026-06-15T00:00:00Z')
        `)
        .run(order.id),
    /UNIQUE constraint failed/
  );
});

test('Atomic rollback safety: failed multi-item checkout leaves zero partial stock deduction and zero orphan ledger rows', (t) => {
  const db = createFreshDb(t);

  const mouseStockBefore = getStock(db, 'SKU-MOUSE');
  const laptopStockBefore = getStock(db, 'SKU-LAPTOP');

  assert.throws(
    () =>
      createOrder(
        db,
        {
          buyerId: 'buyer-rollback',
          cartId: 'cart-rollback',
          items: [
            { sku: 'SKU-MOUSE', qty: 3 },
            { sku: 'SKU-LAPTOP', qty: 20 }, // exceeds stock (5)
          ],
          idempotencyKey: 'idem-rollback-1',
        },
        { now: FIXED_NOW }
      ),
    (err) => err instanceof DomainError && err.code === 'INSUFFICIENT_STOCK'
  );

  assert.equal(getStock(db, 'SKU-MOUSE'), mouseStockBefore);
  assert.equal(getStock(db, 'SKU-LAPTOP'), laptopStockBefore);
  assert.equal(countOrdersByCart(db, 'cart-rollback'), 0);
  assert.equal(getLedgerEntries(db).length, 0);
  assert.equal(reconcileInventory(db).balanced, true);
});

test('Independent SQL Inventory Reconciliation Oracle: positive balance check and negative drift detection', (t) => {
  const db = createFreshDb(t);

  // Create two orders: one transitions to PAID, one transitions to CANCELLED (restoring stock)
  const first = createOrder(
    db,
    {
      buyerId: 'buyer-rec-1',
      cartId: 'cart-rec-1',
      items: [{ sku: 'SKU-LAPTOP', qty: 2 }],
      couponCode: 'SAVE10',
      idempotencyKey: 'idem-rec-1',
    },
    { now: FIXED_NOW }
  );

  const second = createOrder(
    db,
    {
      buyerId: 'buyer-rec-2',
      cartId: 'cart-rec-2',
      items: [{ sku: 'SKU-KEYBOARD', qty: 3 }],
      idempotencyKey: 'idem-rec-2',
    },
    { now: FIXED_NOW }
  );

  const ts = String(Math.floor(FIXED_NOW.getTime() / 1000));
  const cancelBody = JSON.stringify({
    eventId: 'evt-cancel-rec-2',
    orderId: second.order.id,
    eventType: 'PAYMENT_CANCELLED',
  });
  handlePaymentWebhook(
    db,
    {
      rawBody: cancelBody,
      timestamp: ts,
      signature: signWebhookPayload({ rawBody: cancelBody, timestamp: ts, secret: SECRET }),
      secret: SECRET,
    },
    { now: FIXED_NOW }
  );

  // Positive Oracle verification: stock matches initial_stock - active ordered qty
  assert.equal(getStock(db, 'SKU-LAPTOP'), 3);
  assert.equal(getStock(db, 'SKU-KEYBOARD'), 10); // restored upon cancellation
  const positiveCheck = reconcileInventory(db);
  assert.equal(positiveCheck.balanced, true);
  assert.ok(positiveCheck.items.every((item) => item.drift === 0));

  // Negative Oracle verification: simulate silent out-of-band stock drift bug
  db.prepare("UPDATE products SET stock = stock - 1 WHERE sku = 'SKU-LAPTOP'").run();
  const negativeCheck = reconcileInventory(db);
  assert.equal(negativeCheck.balanced, false);
  const driftedLaptop = negativeCheck.items.find((i) => i.sku === 'SKU-LAPTOP');
  assert.equal(driftedLaptop.drift, -1);
  assert.equal(first.order.status, 'PENDING');
});

test('Idempotency DB Oracle: replaying the same order writes zero duplicate orders and zero duplicate ledger rows', (t) => {
  const db = createFreshDb(t);

  const req = {
    buyerId: 'buyer-idem-db',
    cartId: 'cart-idem-db',
    items: [{ sku: 'SKU-MOUSE', qty: 4 }],
    couponCode: 'FLAT5K',
    idempotencyKey: 'idem-db-key-1',
  };

  const first = createOrder(db, req, { now: FIXED_NOW });
  const second = createOrder(db, req, { now: FIXED_NOW });
  const third = createOrder(db, req, { now: FIXED_NOW });

  assert.equal(first.replayed, false);
  assert.equal(second.replayed, true);
  assert.equal(third.replayed, true);
  assert.equal(first.order.id, second.order.id);
  assert.equal(countOrdersByCart(db, 'cart-idem-db'), 1);
  assert.equal(getStock(db, 'SKU-MOUSE'), 16);

  const ledger = getLedgerEntries(db, first.order.id);
  assert.equal(ledger.length, 1);
  assert.equal(ledger[0].eventType, 'ORDER_CREATED');
  assert.equal(reconcileInventory(db).balanced, true);
});
