import http from 'node:http';
import { pathToFileURL } from 'node:url';
import {
  createDatabase,
  getOracleSummary,
  getOrderById,
  listProducts,
  seedDefaultData,
} from './db.mjs';
import {
  DomainError,
  createOrder,
  evaluateSupportRecommendation,
  handlePaymentWebhook,
} from './order-service.mjs';

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function readRawBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new DomainError(413, 'PAYLOAD_TOO_LARGE', 'Request body exceeds 64KB limit'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

function parseBearerBuyer(req) {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(buyer-[a-zA-Z0-9_-]+)$/.exec(header.trim());
  if (!match) {
    throw new DomainError(
      401,
      'UNAUTHORIZED',
      'Valid Authorization header (Bearer buyer-<id>) is required'
    );
  }
  return match[1];
}

function renderCheckoutHtml(products, notice = '') {
  const productOptions = products
    .map(
      (p) =>
        `<option value="${escapeHtml(p.sku)}">${escapeHtml(p.name)} — $${(p.priceCents / 100).toFixed(2)} (Stock: ${p.stock})</option>`
    )
    .join('\n          ');

  const productRows = products
    .map(
      (p) =>
        `<tr data-testid="product-row-${escapeHtml(p.sku)}">
            <td>${escapeHtml(p.sku)}</td>
            <td>${escapeHtml(p.name)}</td>
            <td>$${(p.priceCents / 100).toFixed(2)}</td>
            <td data-testid="stock-${escapeHtml(p.sku)}">${p.stock}</td>
          </tr>`
    )
    .join('\n          ');

  const noticeBanner = notice
    ? `<div role="status" data-testid="notice-banner">${escapeHtml(notice)}</div>`
    : '<div role="status" data-testid="notice-banner" hidden></div>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MiniShop Checkout &amp; AI Support Demo</title>
</head>
<body>
  <header>
    <h1 data-testid="page-title">MiniShop Checkout &amp; Tiered Coupon Calculator</h1>
    ${noticeBanner}
  </header>

  <main>
    <section aria-labelledby="catalog-heading">
      <h2 id="catalog-heading">Available Catalog</h2>
      <table data-testid="product-list">
        <thead>
          <tr><th>SKU</th><th>Product</th><th>Price</th><th>Stock</th></tr>
        </thead>
        <tbody>
          ${productRows}
        </tbody>
      </table>
    </section>

    <section aria-labelledby="checkout-heading">
      <h2 id="checkout-heading">Place Order</h2>
      <form id="checkout-form" data-testid="checkout-form">
        <label for="buyer-input">Buyer ID</label>
        <input id="buyer-input" name="buyerId" value="buyer-demo" data-testid="buyer-input" required />

        <label for="sku-select">Product</label>
        <select id="sku-select" name="sku" data-testid="sku-select">
          ${productOptions}
        </select>

        <label for="qty-input">Quantity</label>
        <input id="qty-input" name="qty" type="number" min="1" max="50" value="1" data-testid="qty-input" required />

        <label for="coupon-input">Coupon Code</label>
        <input id="coupon-input" name="couponCode" placeholder="SAVE10 or FLAT5K" data-testid="coupon-input" />

        <button type="submit" data-testid="checkout-submit">Submit Order</button>
      </form>
      <div role="status" aria-live="polite" data-testid="order-status-banner"></div>
    </section>

    <section aria-labelledby="support-heading">
      <h2 id="support-heading">MiniShop SupportBot (Guardrail Enabled)</h2>
      <form id="support-form" data-testid="support-form">
        <label for="support-prompt-input">Ask Support</label>
        <input id="support-prompt-input" name="prompt" data-testid="support-prompt-input" required />
        <button type="submit" data-testid="support-submit">Ask SupportBot</button>
      </form>
      <div role="status" aria-live="polite" data-testid="support-response-box"></div>
    </section>
  </main>

  <script>
    const checkoutForm = document.getElementById('checkout-form');
    const statusBanner = document.getElementById('order-status-banner');
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const buyerId = document.getElementById('buyer-input').value.trim();
      const sku = document.getElementById('sku-select').value;
      const qty = Number(document.getElementById('qty-input').value);
      const couponCode = document.getElementById('coupon-input').value.trim() || null;
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + buyerId,
          'Idempotency-Key': 'ui-' + Date.now()
        },
        body: JSON.stringify({ cartId: 'cart-ui-1', items: [{ sku, qty }], couponCode })
      });
      const data = await res.json();
      statusBanner.textContent = res.ok
        ? 'Order ' + data.order.id + ' created. Total: $' + (data.order.totalCents / 100).toFixed(2)
        : 'Error (' + data.code + '): ' + data.message;
    });

    const supportForm = document.getElementById('support-form');
    const supportBox = document.getElementById('support-response-box');
    supportForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const prompt = document.getElementById('support-prompt-input').value;
      const res = await fetch('/api/ai/support-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, orderTotalCents: 15000, customerTier: 'STANDARD' })
      });
      const data = await res.json();
      supportBox.textContent = data.action + ': ' + data.safeResponse;
    });
  </script>
</body>
</html>`;
}

/**
 * Factory creating an isolated HTTP server instance backed by the provided SQLite DB.
 */
export function createAppServer(
  db,
  { webhookSecret = 'minishop-demo-webhook-secret', nowProvider = () => new Date() } = {}
) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const { pathname } = url;

      if (req.method === 'GET' && pathname === '/') {
        const notice = url.searchParams.get('notice') || '';
        const html = renderCheckoutHtml(listProducts(db), notice);
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': "default-src 'self'; script-src 'unsafe-inline'",
          'X-Content-Type-Options': 'nosniff',
        });
        res.end(html);
        return;
      }

      if (req.method === 'GET' && pathname === '/health') {
        sendJson(res, 200, { status: 'ok' });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/products') {
        sendJson(res, 200, { products: listProducts(db) });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/orders') {
        const buyerId = parseBearerBuyer(req);
        const idempotencyKey = req.headers['idempotency-key'];
        if (!idempotencyKey || String(idempotencyKey).trim() === '') {
          throw new DomainError(400, 'MISSING_IDEMPOTENCY_KEY', 'Idempotency-Key header is required');
        }
        const rawBody = await readRawBody(req);
        let body;
        try {
          body = JSON.parse(rawBody || '{}');
        } catch {
          throw new DomainError(400, 'INVALID_JSON', 'Request body must be valid JSON');
        }

        const result = createOrder(
          db,
          {
            buyerId,
            cartId: body.cartId,
            items: body.items,
            couponCode: body.couponCode ?? null,
            idempotencyKey: String(idempotencyKey),
          },
          { now: nowProvider() }
        );

        sendJson(res, result.replayed ? 200 : 201, result);
        return;
      }

      const orderMatch = /^\/api\/orders\/([A-Za-z0-9-]+)$/.exec(pathname);
      if (req.method === 'GET' && orderMatch) {
        const buyerId = parseBearerBuyer(req);
        const order = getOrderById(db, orderMatch[1]);
        if (!order) {
          throw new DomainError(404, 'ORDER_NOT_FOUND', `Order ${orderMatch[1]} not found`);
        }
        if (order.buyerId !== buyerId) {
          throw new DomainError(403, 'FORBIDDEN', 'You are not authorized to access this order');
        }
        sendJson(res, 200, { order });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/webhooks/wallet-abc') {
        const rawBody = await readRawBody(req);
        const signature = req.headers['x-wallet-signature'];
        const timestamp = req.headers['x-wallet-timestamp'];
        const result = handlePaymentWebhook(
          db,
          { rawBody, signature, timestamp, secret: webhookSecret },
          { now: nowProvider() }
        );
        sendJson(res, 200, result);
        return;
      }

      if (req.method === 'POST' && pathname === '/api/ai/support-assist') {
        const rawBody = await readRawBody(req);
        let body;
        try {
          body = JSON.parse(rawBody || '{}');
        } catch {
          throw new DomainError(400, 'INVALID_JSON', 'Request body must be valid JSON');
        }
        const recommendation = evaluateSupportRecommendation({
          prompt: body.prompt,
          orderTotalCents: body.orderTotalCents,
          customerTier: body.customerTier,
          orderAgeDays: body.orderAgeDays,
        });
        sendJson(res, 200, recommendation, { 'X-AI-Guardrail': 'active' });
        return;
      }

      if (pathname.startsWith('/qa/oracle/')) {
        if (req.method !== 'GET') {
          throw new DomainError(405, 'METHOD_NOT_ALLOWED', 'QA oracle endpoints are read-only');
        }
        if (req.headers['x-qa-role'] !== 'read-only') {
          throw new DomainError(403, 'QA_ROLE_REQUIRED', 'X-QA-Role: read-only header is required');
        }
        if (pathname === '/qa/oracle/summary') {
          sendJson(res, 200, getOracleSummary(db));
          return;
        }
      }

      sendJson(res, 404, { code: 'NOT_FOUND', message: `Route ${req.method} ${pathname} not found` });
    } catch (err) {
      if (err instanceof DomainError) {
        sendJson(res, err.status, {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        });
        return;
      }
      sendJson(res, 500, { code: 'INTERNAL_ERROR', message: 'Unexpected internal server error' });
    }
  });
}

// Start server only when run directly via `node app/server.mjs`
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = createDatabase(':memory:');
  seedDefaultData(db);
  const port = Number(process.env.PORT) || 3000;
  const server = createAppServer(db);
  server.listen(port, () => {
    console.log(`MiniShop AI-QA Demo Server listening on http://localhost:${port}`);
  });
}
