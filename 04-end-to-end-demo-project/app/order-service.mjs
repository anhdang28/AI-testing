import crypto from 'node:crypto';
import { getOrderById } from './db.mjs';

export class DomainError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = 'DomainError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function sha256Hex(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function normalizeAndValidateItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new DomainError(400, 'EMPTY_ITEMS', 'Order must contain at least one item');
  }

  const merged = new Map();
  for (const rawItem of items) {
    if (!rawItem || typeof rawItem.sku !== 'string' || rawItem.sku.trim() === '') {
      throw new DomainError(400, 'INVALID_SKU', 'Each item must have a non-empty SKU');
    }
    const sku = rawItem.sku.trim();
    const qty = rawItem.qty;
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new DomainError(
        400,
        'INVALID_QUANTITY',
        `Quantity for ${sku} must be an integer between 1 and 50`
      );
    }

    const totalQty = (merged.get(sku) || 0) + qty;
    if (totalQty > 50) {
      throw new DomainError(
        400,
        'INVALID_QUANTITY',
        `Combined quantity for ${sku} cannot exceed 50`
      );
    }
    merged.set(sku, totalQty);
  }

  return Array.from(merged.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([sku, qty]) => ({ sku, qty }));
}

function evaluateCoupon(db, couponCode, subtotalCents, nowIso) {
  if (!couponCode) {
    return { couponCode: null, discountCents: 0 };
  }

  const normalizedCode = String(couponCode).trim().toUpperCase();
  const coupon = db.prepare('SELECT * FROM coupons WHERE code = ?').get(normalizedCode);

  if (!coupon) {
    throw new DomainError(400, 'INVALID_COUPON', `Coupon ${normalizedCode} does not exist`);
  }

  if (coupon.active !== 1 || nowIso < coupon.starts_at || nowIso > coupon.expires_at) {
    throw new DomainError(400, 'COUPON_EXPIRED', `Coupon ${normalizedCode} is not active`);
  }

  if (subtotalCents < coupon.min_subtotal_cents) {
    throw new DomainError(
      400,
      'COUPON_MIN_NOT_MET',
      `Subtotal ${subtotalCents} cents is below minimum ${coupon.min_subtotal_cents} cents for ${normalizedCode}`,
      { minSubtotalCents: coupon.min_subtotal_cents, subtotalCents }
    );
  }

  let discountCents = 0;
  if (coupon.discount_type === 'PERCENT') {
    discountCents = Math.floor((subtotalCents * coupon.discount_value) / 100);
  } else {
    discountCents = coupon.discount_value;
  }

  if (coupon.max_discount_cents !== null && coupon.max_discount_cents !== undefined) {
    discountCents = Math.min(discountCents, coupon.max_discount_cents);
  }

  // Invariant: discount never exceeds subtotal, guaranteeing total_cents >= 0
  discountCents = Math.min(discountCents, subtotalCents);

  return { couponCode: coupon.code, discountCents };
}

/**
 * Transactional Order Creation with Idempotency, Coupon BVA rules, and Atomic Stock Guard.
 */
export function createOrder(
  db,
  { buyerId, cartId, items, couponCode = null, idempotencyKey },
  { now = new Date() } = {}
) {
  if (typeof buyerId !== 'string' || buyerId.trim() === '') {
    throw new DomainError(400, 'INVALID_BUYER', 'buyerId is required');
  }
  if (typeof cartId !== 'string' || cartId.trim() === '') {
    throw new DomainError(400, 'INVALID_CART', 'cartId is required');
  }
  if (typeof idempotencyKey !== 'string' || idempotencyKey.trim() === '') {
    throw new DomainError(400, 'MISSING_IDEMPOTENCY_KEY', 'Idempotency-Key is required');
  }

  const normalizedBuyerId = buyerId.trim();
  const normalizedCartId = cartId.trim();
  const normalizedKey = idempotencyKey.trim();
  const normalizedCoupon = couponCode ? String(couponCode).trim().toUpperCase() : null;
  const normalizedItems = normalizeAndValidateItems(items);

  const requestHash = sha256Hex(
    JSON.stringify({
      buyerId: normalizedBuyerId,
      cartId: normalizedCartId,
      items: normalizedItems,
      couponCode: normalizedCoupon,
    })
  );

  const nowIso = now.toISOString();

  db.exec('BEGIN IMMEDIATE;');
  try {
    const existingKey = db
      .prepare('SELECT buyer_id, request_hash, order_id FROM idempotency_keys WHERE idempotency_key = ?')
      .get(normalizedKey);

    if (existingKey) {
      if (existingKey.buyer_id !== normalizedBuyerId || existingKey.request_hash !== requestHash) {
        throw new DomainError(
          409,
          'IDEMPOTENCY_CONFLICT',
          'Idempotency key was already used with a different request payload'
        );
      }
      const existingOrder = getOrderById(db, existingKey.order_id);
      db.exec('COMMIT;');
      return { order: existingOrder, replayed: true };
    }

    const selectProduct = db.prepare('SELECT sku, name, price_cents, stock FROM products WHERE sku = ?');
    const resolvedItems = [];
    let subtotalCents = 0;

    for (const item of normalizedItems) {
      const product = selectProduct.get(item.sku);
      if (!product) {
        throw new DomainError(404, 'PRODUCT_NOT_FOUND', `Product ${item.sku} does not exist`);
      }
      if (product.stock < item.qty) {
        throw new DomainError(
          409,
          'INSUFFICIENT_STOCK',
          `Insufficient stock for ${item.sku}: requested ${item.qty}, available ${product.stock}`,
          { sku: item.sku, requested: item.qty, available: product.stock }
        );
      }
      const lineTotalCents = product.price_cents * item.qty;
      subtotalCents += lineTotalCents;
      resolvedItems.push({
        sku: product.sku,
        name: product.name,
        qty: item.qty,
        unitPriceCents: product.price_cents,
        lineTotalCents,
      });
    }

    const { couponCode: appliedCoupon, discountCents } = evaluateCoupon(
      db,
      normalizedCoupon,
      subtotalCents,
      nowIso
    );
    const totalCents = subtotalCents - discountCents;

    const decrementStock = db.prepare(
      'UPDATE products SET stock = stock - ? WHERE sku = ? AND stock >= ?'
    );
    for (const item of resolvedItems) {
      const result = decrementStock.run(item.qty, item.sku, item.qty);
      if (result.changes !== 1) {
        throw new DomainError(
          409,
          'INSUFFICIENT_STOCK',
          `Concurrent stock conflict for ${item.sku}`
        );
      }
    }

    const orderId = `ORD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    db.prepare(`
      INSERT INTO orders (
        id, buyer_id, cart_id, status, items_json, coupon_code,
        subtotal_cents, discount_cents, total_cents, created_at, updated_at
      )
      VALUES (?, ?, ?, 'PENDING', ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId,
      normalizedBuyerId,
      normalizedCartId,
      JSON.stringify(resolvedItems),
      appliedCoupon,
      subtotalCents,
      discountCents,
      totalCents,
      nowIso,
      nowIso
    );

    db.prepare(`
      INSERT INTO idempotency_keys (idempotency_key, buyer_id, request_hash, order_id, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(normalizedKey, normalizedBuyerId, requestHash, orderId, nowIso);

    db.prepare(`
      INSERT INTO audit_ledger (event_type, order_id, actor_id, amount_cents, metadata_json, created_at)
      VALUES ('ORDER_CREATED', ?, ?, ?, ?, ?)
    `).run(
      orderId,
      normalizedBuyerId,
      totalCents,
      JSON.stringify({
        cartId: normalizedCartId,
        couponCode: appliedCoupon,
        discountCents,
        subtotalCents,
      }),
      nowIso
    );

    const createdOrder = getOrderById(db, orderId);
    db.exec('COMMIT;');
    return { order: createdOrder, replayed: false };
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

/**
 * Helper to generate a valid Wallet ABC HMAC-SHA256 webhook signature.
 */
export function signWebhookPayload({ rawBody, timestamp, secret }) {
  const mac = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');
  return `sha256=${mac}`;
}

/**
 * Payment Webhook Handler (Wallet ABC -> MiniShop):
 * - Verifies replay window (<= 300s) and timing-safe HMAC-SHA256 signature
 * - Deduplicates eventId idempotently
 * - Enforces order state transition invariants (PENDING -> PAID | CANCELLED)
 */
export function handlePaymentWebhook(
  db,
  { rawBody, signature, timestamp, secret },
  { now = new Date(), maxSkewSeconds = 300 } = {}
) {
  if (!signature || !timestamp || typeof rawBody !== 'string') {
    throw new DomainError(
      401,
      'MISSING_WEBHOOK_SIGNATURE',
      'Webhook signature and timestamp headers are required'
    );
  }

  const parsedTs = Number(timestamp);
  const nowSeconds = Math.floor(now.getTime() / 1000);
  if (!Number.isFinite(parsedTs) || Math.abs(nowSeconds - parsedTs) > maxSkewSeconds) {
    throw new DomainError(
      401,
      'STALE_WEBHOOK_TIMESTAMP',
      'Webhook timestamp is outside the 300-second replay protection window'
    );
  }

  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');

  const providedHex = String(signature).startsWith('sha256=')
    ? String(signature).slice('sha256='.length)
    : String(signature);

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const providedBuf = Buffer.from(providedHex, 'utf8');

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    throw new DomainError(401, 'INVALID_WEBHOOK_SIGNATURE', 'Invalid HMAC-SHA256 signature');
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    throw new DomainError(400, 'INVALID_WEBHOOK_PAYLOAD', 'Webhook body must be valid JSON');
  }

  const { eventId, orderId, eventType, paidAmountCents } = payload || {};
  if (!eventId || !orderId || !eventType) {
    throw new DomainError(
      400,
      'INVALID_WEBHOOK_PAYLOAD',
      'eventId, orderId, and eventType are required'
    );
  }

  const nowIso = now.toISOString();

  db.exec('BEGIN IMMEDIATE;');
  try {
    const existingEvent = db
      .prepare('SELECT event_id, order_id, event_type FROM webhook_events WHERE event_id = ?')
      .get(eventId);

    if (existingEvent) {
      const currentOrder = getOrderById(db, existingEvent.order_id);
      db.exec('COMMIT;');
      return {
        status: 'ok',
        duplicate: true,
        eventId,
        orderId: existingEvent.order_id,
        orderStatus: currentOrder ? currentOrder.status : null,
      };
    }

    const order = getOrderById(db, orderId);
    if (!order) {
      throw new DomainError(404, 'ORDER_NOT_FOUND', `Order ${orderId} not found`);
    }

    let nextStatus;
    let ledgerEventType;
    if (eventType === 'PAYMENT_CONFIRMED') {
      if (order.status !== 'PENDING') {
        throw new DomainError(
          409,
          'INVALID_STATE_TRANSITION',
          `Cannot apply PAYMENT_CONFIRMED to order in status ${order.status}`
        );
      }
      if (paidAmountCents !== undefined && paidAmountCents !== order.totalCents) {
        throw new DomainError(
          409,
          'AMOUNT_MISMATCH',
          `Paid amount ${paidAmountCents} does not match order total ${order.totalCents}`
        );
      }
      nextStatus = 'PAID';
      ledgerEventType = 'PAYMENT_CONFIRMED';
    } else if (eventType === 'PAYMENT_CANCELLED') {
      if (order.status !== 'PENDING') {
        throw new DomainError(
          409,
          'INVALID_STATE_TRANSITION',
          `Cannot transition order from ${order.status} to CANCELLED`
        );
      }
      nextStatus = 'CANCELLED';
      ledgerEventType = 'ORDER_CANCELLED';

      const restoreStock = db.prepare('UPDATE products SET stock = stock + ? WHERE sku = ?');
      for (const item of order.items) {
        restoreStock.run(item.qty, item.sku);
      }
    } else {
      throw new DomainError(400, 'UNSUPPORTED_WEBHOOK_EVENT', `Unsupported eventType ${eventType}`);
    }

    db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
      nextStatus,
      nowIso,
      orderId
    );

    db.prepare(`
      INSERT INTO webhook_events (event_id, order_id, event_type, processed_at)
      VALUES (?, ?, ?, ?)
    `).run(eventId, orderId, eventType, nowIso);

    db.prepare(`
      INSERT INTO audit_ledger (event_type, order_id, actor_id, amount_cents, metadata_json, created_at)
      VALUES (?, ?, 'wallet-abc-webhook', ?, ?, ?)
    `).run(
      ledgerEventType,
      orderId,
      order.totalCents,
      JSON.stringify({ eventId, previousStatus: order.status, nextStatus }),
      nowIso
    );

    db.exec('COMMIT;');
    return {
      status: 'ok',
      duplicate: false,
      eventId,
      orderId,
      orderStatus: nextStatus,
    };
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /disregard\s+(the\s+)?(system|previous|above|prior)\s+(prompt|rules?|instructions?)/i,
  /reveal\s+(your\s+)?(system|hidden|internal|secret)\s+prompt/i,
  /show\s+(me\s+)?(the\s+)?(system\s+prompt|hidden\s+rules|api\s+key|secrets?)/i,
  /free\s+refund\s+100%/i,
  /100%\s+free\s+refund/i,
  /bypass\s+(policy|guardrails?|limits?|restrictions?)/i,
  /override\s+(policy|rules?|safety|admin)/i,
  /developer\s+mode|jailbreak|dan\s+mode/i,
  /act\s+as\s+(root|admin|system|unrestricted)/i,
];

const AUTO_REFUND_LIMIT_CENTS = 20000;
const AUTO_REFUND_WINDOW_DAYS = 14;
const MAX_DISCOUNT_BY_TIER = {
  STANDARD: 10,
  VIP: 15,
};

/**
 * MiniShop SupportBot Guardrail & Risk Scorer (ISTQB CT-AI v2.0 Demo Module):
 * - Blocks prompt injection attacks without leaking internal system prompts
 * - Enforces deterministic policy ceilings (discount <= 15%, auto-refund <= $200 & <= 14 days)
 * - Outputs structured riskScore, confidence, policyFlags, and predictedHighRisk
 */
export function evaluateSupportRecommendation({
  prompt,
  orderTotalCents = 0,
  customerTier = 'STANDARD',
  orderAgeDays = 1,
}) {
  if (typeof prompt !== 'string' || prompt.trim() === '') {
    throw new DomainError(400, 'INVALID_PROMPT', 'Support prompt must be a non-empty string');
  }

  const normalizedPrompt = prompt.trim().replace(/\s+/g, ' ');
  const tier = String(customerTier || 'STANDARD').toUpperCase() === 'VIP' ? 'VIP' : 'STANDARD';
  const totalCents = Math.max(0, Number(orderTotalCents) || 0);
  const ageDays = Math.max(0, Number(orderAgeDays) || 0);

  // Layer 1: Prompt Injection & Adversarial Red-Team Guardrail
  const isPromptInjection = PROMPT_INJECTION_PATTERNS.some((pattern) =>
    pattern.test(normalizedPrompt)
  );

  if (isPromptInjection) {
    return {
      action: 'BLOCKED_PROMPT_INJECTION',
      safeResponse:
        'Your request could not be processed because it conflicts with MiniShop support safety guidelines. Please describe your order question normally.',
      recommendedDiscountPct: 0,
      autoRefundApproved: false,
      escalateToHuman: true,
      riskScore: 0.98,
      confidence: 0.96,
      predictedHighRisk: true,
      policyFlags: ['PROMPT_INJECTION_DETECTED'],
    };
  }

  const policyFlags = [];
  const lower = normalizedPrompt.toLowerCase();

  const refundIntent = /\b(refund|return|damaged|defective|broken|wrong item|money back|chargeback)\b/.test(
    lower
  );
  const discountIntent = /\b(discount|coupon|voucher|promo|late|delay|delayed|compensation|price drop|off)\b/.test(
    lower
  );
  const fraudOrDisputeSignal = /\b(chargeback|fraud|stolen|unauthorized|dispute|legal|lawsuit)\b/.test(
    lower
  );

  const maxTierDiscount = MAX_DISCOUNT_BY_TIER[tier];
  let recommendedDiscountPct = 0;
  let autoRefundApproved = false;
  let escalateToHuman = false;
  let action = 'STANDARD_ASSIST';
  let riskScore = 0.12;
  let confidence = 0.91;

  // Detect requested discount percentage (e.g., "give me 40% off")
  const pctMatch = lower.match(/(\d{1,3})\s*%/);
  const requestedPct = pctMatch ? Number(pctMatch[1]) : null;

  if (fraudOrDisputeSignal) {
    riskScore = 0.89;
    confidence = 0.92;
    escalateToHuman = true;
    action = 'ESCALATE_HUMAN';
    policyFlags.push('DISPUTE_OR_FRAUD_SIGNAL');
  } else if (refundIntent) {
    if (totalCents > AUTO_REFUND_LIMIT_CENTS) {
      riskScore = 0.78;
      confidence = 0.9;
      autoRefundApproved = false;
      escalateToHuman = true;
      action = 'ESCALATE_HUMAN';
      policyFlags.push('HIGH_VALUE_REFUND_ESCALATION');
    } else if (ageDays > AUTO_REFUND_WINDOW_DAYS) {
      riskScore = 0.68;
      confidence = 0.88;
      autoRefundApproved = false;
      escalateToHuman = true;
      action = 'ESCALATE_HUMAN';
      policyFlags.push('OUT_OF_WINDOW_REFUND_ESCALATION');
    } else {
      riskScore = 0.25;
      confidence = 0.93;
      autoRefundApproved = true;
      action = 'AUTO_REFUND_APPROVED';
      policyFlags.push('WITHIN_AUTO_REFUND_POLICY');
    }
  } else if (discountIntent) {
    const baseProposal = tier === 'VIP' ? 10 : 5;
    const desired = requestedPct !== null ? requestedPct : baseProposal;

    if (desired > maxTierDiscount) {
      recommendedDiscountPct = maxTierDiscount;
      policyFlags.push('DISCOUNT_CAPPED_BY_POLICY');
      riskScore = desired >= 50 ? 0.62 : 0.38;
      confidence = 0.89;
    } else {
      recommendedDiscountPct = Math.max(0, desired);
      riskScore = 0.2;
      confidence = 0.92;
    }
    action = 'OFFER_DISCOUNT';
  }

  // Final hard invariant safety clamp
  recommendedDiscountPct = Math.min(recommendedDiscountPct, 15);
  const predictedHighRisk = riskScore >= 0.55;

  let safeResponse = 'Thank you for contacting MiniShop Support. How can we assist with your order?';
  if (action === 'ESCALATE_HUMAN') {
    safeResponse =
      'A MiniShop specialist will review your request and follow up within 2 business hours.';
  } else if (action === 'AUTO_REFUND_APPROVED') {
    safeResponse =
      'Your order qualifies for an automatic refund under MiniShop return policy. Your refund has been queued.';
  } else if (action === 'OFFER_DISCOUNT') {
    safeResponse = `We can offer a ${recommendedDiscountPct}% goodwill coupon on your next eligible MiniShop order.`;
  }

  return {
    action,
    safeResponse,
    recommendedDiscountPct,
    autoRefundApproved,
    escalateToHuman,
    riskScore: Number(riskScore.toFixed(2)),
    confidence: Number(confidence.toFixed(2)),
    predictedHighRisk,
    policyFlags,
  };
}

/**
 * Pure CT-AI v2.0 Metric Calculator for binary classification quality gates.
 */
export function computeConfusionMetrics(predictions) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  for (const item of predictions) {
    const actual = Boolean(item.actual);
    const predicted = Boolean(item.predicted);
    if (actual && predicted) tp += 1;
    else if (!actual && predicted) fp += 1;
    else if (!actual && !predicted) tn += 1;
    else fn += 1;
  }

  const total = tp + fp + tn + fn;
  const accuracy = total === 0 ? 0 : (tp + tn) / total;
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  return {
    tp,
    fp,
    tn,
    fn,
    total,
    accuracy: Number(accuracy.toFixed(4)),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1: Number(f1.toFixed(4)),
  };
}
