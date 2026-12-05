# Stage 05 — Adversarial AI QA PR Review Sample (`PR #204`)

> [!WARNING]
> Đây là tình huống thực chiến minh họa cách **Adversarial AI QA PR Review** chặn đứng **3 lỗi tinh vi** ngay trên Pull Request trước khi merge — bao gồm cả một **Phantom / False-Green Test** mà mắt thường lướt nhanh rất dễ bỏ qua!

## 1. Incoming Developer PR Diff (`feat/ms-204-coupon-and-checkout`)

```diff
--- a/app/order-service.mjs
+++ b/app/order-service.mjs
@@ -62,8 +62,9 @@ function evaluateCoupon(db, couponCode, subtotalCents, nowIso) {
     throw new DomainError(400, 'COUPON_EXPIRED', `Coupon ${normalizedCode} is not active`);
   }
 
-  if (subtotalCents < coupon.min_subtotal_cents) {
+  // [BUG #1] Off-by-one: rejects orders right at exact min_subtotal_cents (50000)!
+  if (subtotalCents <= coupon.min_subtotal_cents) {
     throw new DomainError(
       400,
       'COUPON_MIN_NOT_MET',
@@ -118,22 +119,19 @@ export function createOrder(
   const nowIso = now.toISOString();
 
-  db.exec('BEGIN IMMEDIATE;');
-  try {
-    ...
-    const decrementStock = db.prepare(
-      'UPDATE products SET stock = stock - ? WHERE sku = ? AND stock >= ?'
-    );
-    for (const item of resolvedItems) {
-      const result = decrementStock.run(item.qty, item.sku, item.qty);
-      if (result.changes !== 1) {
-        throw new DomainError(409, 'INSUFFICIENT_STOCK', `Concurrent stock conflict for ${item.sku}`);
-      }
-    }
+  // [BUG #2] Non-atomic check-then-act outside transaction + unguarded UPDATE
+  for (const item of normalizedItems) {
+    const product = db.prepare('SELECT stock FROM products WHERE sku = ?').get(item.sku);
+    if (product.stock < item.qty) {
+      throw new DomainError(409, 'INSUFFICIENT_STOCK', `Insufficient stock for ${item.sku}`);
+    }
+  }
+  for (const item of normalizedItems) {
+    db.prepare('UPDATE products SET stock = stock - ? WHERE sku = ?').run(item.qty, item.sku);
+  }
```

```diff
--- a/tests/api-orders-and-coupons.test.mjs
+++ b/tests/api-orders-and-coupons.test.mjs
@@ -210,14 +210,15 @@
+// [BUG #3] Phantom / False-Green Test: only checks HTTP 201, zero DB/Oracle verification!
+test('checkout with SAVE10 coupon works', async (t) => {
+  const { baseUrl } = await startTestContext(t);
+  const res = await fetch(`${baseUrl}/api/orders`, {
+    method: 'POST',
+    headers: {
+      'Content-Type': 'application/json',
+      Authorization: 'Bearer buyer-alice',
+      'Idempotency-Key': 'idem-smoke-1',
+    },
+    body: JSON.stringify({
+      cartId: 'cart-smoke-1',
+      items: [{ sku: 'SKU-LAPTOP', qty: 1 }],
+      couponCode: 'SAVE10',
+    }),
+  });
+  assert.equal(res.status, 201);
+});
```

---

## 2. Adversarial AI QA Review Report

> [!CAUTION]
> **PR Verdict: `REQUEST CHANGES` — 3 Blocking Findings (`2 Critical / P0 Code Defects`, `1 High / P1 Test Quality Defect`)**

| Finding ID | Severity | Location (`file:line`) | Defect Category | Rule / KB Violated |
| :--- | :---: | :--- | :--- | :--- |
| **PR-F1** | `P0 — Critical` | `app/order-service.mjs:66` | Off-by-one boundary error (`<=` thay vì `<`) | `AC2`, `R-05`, `KB-002` |
| **PR-F2** | `P0 — Critical` | `app/order-service.mjs:123-131` | Non-atomic check-then-act TOCTOU race & partial deduction | `AC3`, `R-06`, `KB-001` |
| **PR-F3** | `P1 — High` | `tests/api-orders-and-coupons.test.mjs:211-225` | Phantom / False-Green Test (chỉ assert `status === 201`) | `R-02` (Anti-Phantom Test) |

### Detailed Evidence & Exploit Analysis

#### Finding `PR-F1`: Off-by-One Coupon Boundary (`app/order-service.mjs:66`)
- **Evidence**: Điều kiện `if (subtotalCents <= coupon.min_subtotal_cents)` từ chối mọi đơn hàng có tổng tiền **đúng bằng** ngưỡng tối thiểu `50000` cents (`$500.00` cho `SAVE10`) hoặc `20000` cents (`$200.00` cho `FLAT5K`), vi phạm trực tiếp `A2` (`subtotalCents >= min_subtotal_cents`).
- **Reproduction**: Mua `2 x SKU-KEYBOARD` (`2 * 25000 = 50000` cents) kèm `SAVE10` -> bị trả lỗi `400 COUPON_MIN_NOT_MET` thay vì giảm `$50.00`.
- **Required Fix**: Đổi thành `if (subtotalCents < coupon.min_subtotal_cents)` và chạy đủ 3-value BVA (`49999`, `50000`, `50001`).

#### Finding `PR-F2`: Non-Atomic Check-Then-Act Stock Race & Partial Write (`app/order-service.mjs:123-131`)
- **Evidence**:
  1. Kiểm tra `product.stock < item.qty` nằm ngoài `BEGIN IMMEDIATE` transaction -> 2 yêu cầu đồng thời đều thấy `stock === 1`, cùng vượt qua vòng `if`, sau đó cùng trừ stock.
  2. Câu lệnh `UPDATE products SET stock = stock - ? WHERE sku = ?` thiếu guard `AND stock >= ?` và không nằm trong transaction -> nếu đơn có 2 sản phẩm và sản phẩm thứ 2 bị lỗi khi ghi `orders` hoặc fail `CHECK`, sản phẩm thứ 1 đã bị trừ stock mà **không rollback** (tạo ra stock drift!).
- **Required Fix**: Bao toàn bộ kiểm tra idempotency + đọc stock + guarded `UPDATE ... WHERE sku = ? AND stock >= ?` + insert `orders`/`idempotency_keys`/`audit_ledger` trong một `BEGIN IMMEDIATE ... COMMIT / ROLLBACK` duy nhất.

#### Finding `PR-F3`: Phantom / False-Green Test (`tests/api-orders-and-coupons.test.mjs:211-225`)
- **Evidence**: Test mới chỉ dùng `SKU-LAPTOP` (`120000` cents — nằm sâu trong vùng hợp lệ nên **không hề phát hiện lỗi `PR-F1`**!) và chỉ kiểm tra duy nhất `assert.equal(res.status, 201)`.
  - Nếu `discountCents` bị tính sai thành `0` -> test vẫn XANH!
  - Nếu tồn kho `SKU-LAPTOP` không hề bị trừ hoặc bị trừ 2 lần -> test vẫn XANH!
  - Nếu tạo trùng 2 bản ghi trong bảng `orders` -> test vẫn XANH!
- **Required Fix**: Viết lại theo Rule `R-02` & `R-05`: assert đầy đủ `subtotalCents`, `discountCents`, `totalCents`, gọi Independent DB Oracle (`getStock`, `countOrdersByCart`, `reconcileInventory`), và bổ sung test 3-value BVA tại đúng biên `50000` cents.

---

## 3. Resolution Status (Verified on Current Codebase)

| Finding ID | Fixed In | Verification Proof | Status |
| :--- | :--- | :--- | :---: |
| **PR-F1** | `app/order-service.mjs` (`subtotalCents < coupon.min_subtotal_cents`) | `tests/api-orders-and-coupons.test.mjs` — `Coupon 3-Value BVA` PASS | **RESOLVED** |
| **PR-F2** | `app/order-service.mjs` (`BEGIN IMMEDIATE` + guarded `UPDATE ... WHERE stock >= ?`) | `tests/api-orders-and-coupons.test.mjs` (`Concurrency race`) + `tests/db-integrity-and-oracle.test.mjs` (`Atomic rollback safety`) PASS | **RESOLVED** |
| **PR-F3** | `tests/api-orders-and-coupons.test.mjs` + `tests/db-integrity-and-oracle.test.mjs` | Mọi test ghi dữ liệu đều assert response + DB Oracle (`reconcileInventory().balanced === true`) | **RESOLVED** |
