import assert from 'node:assert/strict';
import test from 'node:test';
import { createDatabase, seedDefaultData } from '../app/db.mjs';
import { createAppServer } from '../app/server.mjs';

async function startUiServer(t) {
  const db = createDatabase(':memory:');
  seedDefaultData(db);
  const server = createAppServer(db, {
    nowProvider: () => new Date('2026-06-15T10:00:00.000Z'),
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

test('UI Contract: GET / renders semantic landmarks, form labels, and stable data-testid hooks', async (t) => {
  const { baseUrl } = await startUiServer(t);
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /text\/html/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');

  const html = await res.text();
  const requiredTestIds = [
    'page-title',
    'product-list',
    'checkout-form',
    'buyer-input',
    'sku-select',
    'qty-input',
    'coupon-input',
    'checkout-submit',
    'order-status-banner',
    'support-form',
    'support-prompt-input',
    'support-submit',
    'support-response-box',
  ];

  for (const id of requiredTestIds) {
    assert.ok(
      html.includes(`data-testid="${id}"`),
      `Expected HTML to contain stable contract hook data-testid="${id}"`
    );
  }

  // Accessibility & semantic form associations
  assert.ok(html.includes('<main>'));
  assert.ok(html.includes('<label for="sku-select">'));
  assert.ok(html.includes('<label for="coupon-input">'));
  assert.ok(html.includes('role="status"'));
});

test('UI Security Contract: neutralizes reflected XSS payloads and avoids unsafe innerHTML sinks', async (t) => {
  const { baseUrl } = await startUiServer(t);
  const xssPayload = '<script>alert("xss")</script><img src=x onerror=alert(1)>';
  const res = await fetch(`${baseUrl}/?notice=${encodeURIComponent(xssPayload)}`);
  assert.equal(res.status, 200);

  const html = await res.text();
  assert.ok(!html.includes('<script>alert("xss")</script>'), 'Raw script payload must be escaped');
  assert.ok(!html.includes('<img src=x onerror=alert(1)>'), 'Raw img onerror payload must be escaped');
  assert.ok(html.includes('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'));
  assert.ok(!html.includes('.innerHTML'), 'Client UI must use textContent instead of innerHTML');
  assert.ok(html.includes('.textContent'));
});

test('API-to-UI Contract: order placed via API updates catalog stock rendered in checkout HTML', async (t) => {
  const { baseUrl } = await startUiServer(t);

  const beforeHtml = await (await fetch(`${baseUrl}/`)).text();
  assert.ok(beforeHtml.includes('data-testid="stock-SKU-LAPTOP">5<'));

  const orderRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer buyer-ui-flow',
      'Idempotency-Key': 'idem-ui-e2e-1',
    },
    body: JSON.stringify({
      cartId: 'cart-ui-e2e',
      items: [{ sku: 'SKU-LAPTOP', qty: 2 }],
      couponCode: 'SAVE10',
    }),
  });
  assert.equal(orderRes.status, 201);

  const afterHtml = await (await fetch(`${baseUrl}/`)).text();
  assert.ok(afterHtml.includes('data-testid="stock-SKU-LAPTOP">3<'));
});
