import { DatabaseSync } from 'node:sqlite';

/**
 * Create and initialize a SQLite database with strict integrity constraints.
 * Supports `:memory:` for deterministic test isolation or a file path for local runs.
 */
export function createDatabase(dbPath = ':memory:') {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      sku TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL CHECK(price_cents > 0),
      initial_stock INTEGER NOT NULL CHECK(initial_stock >= 0),
      stock INTEGER NOT NULL CHECK(stock >= 0)
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discount_type TEXT NOT NULL CHECK(discount_type IN ('PERCENT', 'FLAT')),
      discount_value INTEGER NOT NULL CHECK(discount_value > 0),
      min_subtotal_cents INTEGER NOT NULL CHECK(min_subtotal_cents >= 0),
      max_discount_cents INTEGER CHECK(max_discount_cents IS NULL OR max_discount_cents >= 0),
      starts_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      cart_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('PENDING', 'PAID', 'CANCELLED')),
      items_json TEXT NOT NULL,
      coupon_code TEXT REFERENCES coupons(code),
      subtotal_cents INTEGER NOT NULL CHECK(subtotal_cents > 0),
      discount_cents INTEGER NOT NULL CHECK(discount_cents >= 0),
      total_cents INTEGER NOT NULL CHECK(total_cents >= 0),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS idempotency_keys (
      idempotency_key TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      request_hash TEXT NOT NULL,
      order_id TEXT NOT NULL UNIQUE REFERENCES orders(id),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS webhook_events (
      event_id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id),
      event_type TEXT NOT NULL,
      processed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      order_id TEXT NOT NULL REFERENCES orders(id),
      actor_id TEXT NOT NULL,
      amount_cents INTEGER NOT NULL CHECK(amount_cents >= 0),
      metadata_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  return db;
}

/**
 * Seed deterministic MiniShop products and coupons for local dev or isolated tests.
 */
export function seedDefaultData(db) {
  const insertProduct = db.prepare(`
    INSERT OR REPLACE INTO products (sku, name, price_cents, initial_stock, stock)
    VALUES (?, ?, ?, ?, ?)
  `);

  const products = [
    ['SKU-LAPTOP', 'MiniShop Pro Laptop 14', 120000, 5, 5],
    ['SKU-MOUSE', 'MiniShop Ergonomic Mouse', 10000, 20, 20],
    ['SKU-KEYBOARD', 'MiniShop Mechanical Keyboard', 25000, 10, 10],
  ];

  for (const row of products) {
    insertProduct.run(...row);
  }

  const insertCoupon = db.prepare(`
    INSERT OR REPLACE INTO coupons (
      code, discount_type, discount_value, min_subtotal_cents,
      max_discount_cents, starts_at, expires_at, active
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const coupons = [
    [
      'SAVE10',
      'PERCENT',
      10,
      50000,
      25000,
      '2026-01-01T00:00:00.000Z',
      '2027-12-31T23:59:59.000Z',
      1,
    ],
    [
      'FLAT5K',
      'FLAT',
      5000,
      20000,
      null,
      '2026-01-01T00:00:00.000Z',
      '2027-12-31T23:59:59.000Z',
      1,
    ],
    [
      'EXPIRED50',
      'PERCENT',
      50,
      10000,
      50000,
      '2025-01-01T00:00:00.000Z',
      '2025-12-31T23:59:59.000Z',
      1,
    ],
  ];

  for (const row of coupons) {
    insertCoupon.run(...row);
  }
}

/**
 * Helper to insert/update a product for boundary or concurrency test setup.
 */
export function upsertProduct(db, { sku, name, priceCents, stock }) {
  db.prepare(`
    INSERT OR REPLACE INTO products (sku, name, price_cents, initial_stock, stock)
    VALUES (?, ?, ?, ?, ?)
  `).run(sku, name, priceCents, stock, stock);
}

/**
 * Read-only QA Oracle Helpers
 */
export function listProducts(db) {
  return db
    .prepare('SELECT sku, name, price_cents, initial_stock, stock FROM products ORDER BY sku ASC')
    .all()
    .map((row) => ({
      sku: row.sku,
      name: row.name,
      priceCents: row.price_cents,
      initialStock: row.initial_stock,
      stock: row.stock,
    }));
}

export function getStock(db, sku) {
  const row = db.prepare('SELECT stock FROM products WHERE sku = ?').get(sku);
  return row ? row.stock : null;
}

export function countOrdersByCart(db, cartId) {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM orders WHERE cart_id = ?').get(cartId);
  return Number(row.cnt);
}

export function getOrderById(db, orderId) {
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!row) return null;
  return {
    id: row.id,
    buyerId: row.buyer_id,
    cartId: row.cart_id,
    status: row.status,
    items: JSON.parse(row.items_json),
    couponCode: row.coupon_code,
    subtotalCents: row.subtotal_cents,
    discountCents: row.discount_cents,
    totalCents: row.total_cents,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getLedgerEntries(db, orderId = null) {
  const rows = orderId
    ? db.prepare('SELECT * FROM audit_ledger WHERE order_id = ? ORDER BY id ASC').all(orderId)
    : db.prepare('SELECT * FROM audit_ledger ORDER BY id ASC').all();

  return rows.map((row) => ({
    id: row.id,
    eventType: row.event_type,
    orderId: row.order_id,
    actorId: row.actor_id,
    amountCents: row.amount_cents,
    metadata: JSON.parse(row.metadata_json),
    createdAt: row.created_at,
  }));
}

/**
 * Independent SQL Inventory Reconciliation Oracle:
 * Verifies that for every SKU: initial_stock - SUM(active ordered qty) === current_stock.
 */
export function reconcileInventory(db) {
  const products = listProducts(db);
  const activeOrders = db
    .prepare("SELECT items_json FROM orders WHERE status IN ('PENDING', 'PAID')")
    .all();

  const orderedBySku = new Map();
  for (const row of activeOrders) {
    const items = JSON.parse(row.items_json);
    for (const item of items) {
      orderedBySku.set(item.sku, (orderedBySku.get(item.sku) || 0) + item.qty);
    }
  }

  const perSku = products.map((product) => {
    const orderedQty = orderedBySku.get(product.sku) || 0;
    const expectedStock = product.initialStock - orderedQty;
    const drift = product.stock - expectedStock;
    return {
      sku: product.sku,
      initialStock: product.initialStock,
      orderedQty,
      currentStock: product.stock,
      expectedStock,
      drift,
      balanced: drift === 0,
    };
  });

  return {
    balanced: perSku.every((entry) => entry.balanced),
    items: perSku,
  };
}

export function getOracleSummary(db) {
  const statusRows = db
    .prepare('SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status')
    .all();
  const ordersByStatus = { PENDING: 0, PAID: 0, CANCELLED: 0 };
  let totalOrders = 0;
  for (const row of statusRows) {
    ordersByStatus[row.status] = Number(row.cnt);
    totalOrders += Number(row.cnt);
  }

  const ledgerCount = Number(
    db.prepare('SELECT COUNT(*) AS cnt FROM audit_ledger').get().cnt
  );
  const idempotencyCount = Number(
    db.prepare('SELECT COUNT(*) AS cnt FROM idempotency_keys').get().cnt
  );
  const webhookCount = Number(
    db.prepare('SELECT COUNT(*) AS cnt FROM webhook_events').get().cnt
  );

  return {
    totalOrders,
    ordersByStatus,
    ledgerCount,
    idempotencyCount,
    webhookCount,
    reconciliation: reconcileInventory(db),
  };
}
