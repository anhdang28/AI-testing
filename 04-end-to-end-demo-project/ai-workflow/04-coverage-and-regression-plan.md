# Stage 04 — Coverage Strategy & Diff-Aware Regression Plan

> [!NOTE]
> Thay vì viết test tràn lan hoặc chạy hồi quy mù quáng, Stage 04 phân loại rõ những gì **Reuse** (tái sử dụng), **Extend** (mở rộng), và **New** (xây mới), đồng thời ánh xạ **Diff-Aware Regression** theo từng file code thay đổi.

## 1. Test Pyramid & Automation Allocation

```mermaid
flowchart TD
    UI["UI Contract & XSS Checks (3 tests — tests/checkout-ui-contract.test.mjs)"]
    AI["CT-AI v2.0 Guardrail & Metrics Gate (4 tests — tests/ai-output-guardrail.test.mjs)"]
    API["API Functional, BVA, Idempotency, Race & Webhook (6 tests — tests/api-orders-and-coupons.test.mjs)"]
    DB["DB Integrity, Rollback & Reconciliation Oracle (4 tests — tests/db-integrity-and-oracle.test.mjs)"]
    UI --> AI --> API --> DB
```

Tổng cộng **17 automated tests** chạy song song/cô lập trong `< 0.5 giây` bằng Node.js built-in test runner (`node --test`), không cần external database server hay browser binary nặng cho tầng contract/API/DB/CT-AI.

## 2. Reuse / Extend / New Decision Matrix

| Capability / Area | Decision | Target Test Suite | Rationale |
| :--- | :---: | :--- | :--- |
| Basic Order Creation & AuthN/AuthZ | **REUSE + EXTEND** | `tests/api-orders-and-coupons.test.mjs` | Giữ khung authz cơ bản, mở rộng kiểm chứng `X-QA-Role: read-only` và owner-scoped `403`. |
| Wallet ABC HMAC Webhook | **EXTEND** | `tests/api-orders-and-coupons.test.mjs` | Mở rộng thêm kiểm tra replay window `> 300s`, deduplicate `eventId`, và state machine `PAID -> CANCELLED (409)`. |
| Tiered Coupon 3-Value BVA (`SAVE10`, `FLAT5K`, `EXPIRED50`) | **NEW** | `tests/api-orders-and-coupons.test.mjs` | Chức năng mới của `MS-204`; tạo fixture giá chính xác (`49999`/`50000`/`50001`, `249990`/`250000`/`300000`). |
| Atomic Rollback & Independent SQL Inventory Reconciliation | **NEW** | `tests/db-integrity-and-oracle.test.mjs` | Xác minh tầng dữ liệu độc lập cả chiều dương (balanced) và chiều âm (drift detection) theo Rule `R-02`. |
| Checkout HTML Contract & Reflected XSS Protection | **NEW** | `tests/checkout-ui-contract.test.mjs` | Bảo vệ hợp đồng `data-testid`, phát hiện sớm `.innerHTML` và lỗi không escape query string. |
| `MiniShop SupportBot` CT-AI v2.0 Guardrail Suite | **NEW** | `tests/ai-output-guardrail.test.mjs` | Module AI lần đầu ra mắt; bắt buộc phủ đủ Red Teaming, Metamorphic Testing, Policy Cap và Confusion Matrix Gate. |

## 3. Diff-Aware Regression Matrix

Khi có Pull Request mới chạm vào các file dưới đây, CI/CD và QA Agent chỉ cần kích hoạt đúng tập regression mục tiêu (kèm full suite trước khi merge vào `main`):

| Changed File Pattern | Risk Surface | Minimum Targeted Regression Command | Mandatory Full Gate Before Merge? |
| :--- | :--- | :--- | :---: |
| `app/db.mjs` | Schema constraints, seed fixtures, SQL oracle | `npm run test:db && npm run test:api` | Yes (`npm test`) |
| `app/order-service.mjs` (`createOrder`, `evaluateCoupon`) | Coupon math, idempotency, atomic stock | `npm run test:api && npm run test:db` | Yes (`npm test`) |
| `app/order-service.mjs` (`handlePaymentWebhook`) | HMAC auth, replay protection, state machine | `npm run test:api && npm run test:db` | Yes (`npm test`) |
| `app/order-service.mjs` (`evaluateSupportRecommendation`) | Prompt injection, discount ceiling, escalation metrics | `npm run test:ai` | Yes (`npm test`) |
| `app/server.mjs` | HTTP routing, auth headers, HTML rendering, CSP/XSS | `npm run test:ui && npm run test:api && npm run test:ai` | Yes (`npm test`) |

## 4. Test Data & Environment Isolation Strategy

- **Zero Shared Mutable State**: Mỗi test case tạo một SQLite `:memory:` mới (`createDatabase(':memory:')`), chạy `seedDefaultData(db)`, và khởi động HTTP server trên ephemeral port `0` (`server.listen(0, '127.0.0.1')`).
- **Deterministic Clock Injection**: Truyền `nowProvider: () => FIXED_NOW` (`2026-06-15T10:00:00.000Z`) để mọi test coupon hết hạn và webhook replay window `300s` không bao giờ bị flaky theo thời gian thực của máy chạy CI.
- **Deterministic Teardown**: Dùng `t.after(...)` để đóng HTTP server và `db.close()` ngay sau từng test case.

> [!IMPORTANT]
> Chiến lược cô lập này đảm bảo 100% test có thể chạy lặp lại vô hạn lần với kết quả đồng nhất (Zero Flakiness) trên cả máy cá nhân và GitHub Actions.
