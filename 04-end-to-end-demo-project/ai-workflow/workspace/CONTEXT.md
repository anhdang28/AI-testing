# MiniShop Workspace Memory — `CONTEXT.md`

> [!NOTE]
> File `CONTEXT.md` đóng vai trò **Project Charter & System Architecture Snapshot** cho AI QA Agent mỗi khi mở session mới. Nội dung luôn ngắn gọn, bất biến theo phiên bản hiện tại, giúp AI hiểu đúng domain trước khi đọc ticket.

## 1. Domain & System Identity

- **Product**: `MiniShop` — nền tảng thương mại điện tử mô phỏng tích hợp cổng thanh toán đối tác `Wallet ABC` và trợ lý hỗ trợ khách hàng `MiniShop SupportBot`.
- **Runtime Stack**: Zero-dependency Node.js standard library (`node:http`, `node:sqlite` `DatabaseSync`, `node:crypto`, `node:test`, `node:assert/strict`), yêu cầu Node.js `>= 24.0.0`.
- **Scope Demo (`MS-204`)**: Order Checkout Engine + Tiered Coupon Calculator + Wallet ABC Webhook + MiniShop SupportBot Guardrail.

## 2. Architecture & Component Map

```mermaid
flowchart LR
    U["Buyer / Browser UI"] -->|"GET / & POST /api/orders"| S["HTTP Server (app/server.mjs)"]
    W["Wallet ABC Payment Gateway"] -->|"POST /api/webhooks/wallet-abc (HMAC-SHA256)"| S
    S --> O["Order & Coupon Service (app/order-service.mjs)"]
    S --> AI["SupportBot Guardrail (app/order-service.mjs)"]
    O -->|"BEGIN IMMEDIATE Transaction"| DB["SQLite DB (app/db.mjs)"]
    QA["QA Agent / Automated Suites"] -->|"GET /qa/oracle/summary (X-QA-Role: read-only)"| S
```

## 3. Core Services & Endpoints

| Layer | Module / Route | Responsibility | Auth / Guardrail |
| :--- | :--- | :--- | :--- |
| **UI** | `GET /` | Checkout & Coupon Calculator + SupportBot form | CSP header, HTML escaping, `textContent` |
| **Catalog API** | `GET /api/products` | Trả danh sách SKU và tồn kho hiện tại | Public read |
| **Order API** | `POST /api/orders` | Tạo đơn hàng atomic, áp dụng coupon, chống trùng | `Authorization: Bearer buyer-<id>` + `Idempotency-Key` |
| **Order Read** | `GET /api/orders/:id` | Xem chi tiết đơn hàng | Owner-scoped AuthZ (`403` nếu khác buyer) |
| **Webhook** | `POST /api/webhooks/wallet-abc` | Cập nhật trạng thái `PENDING -> PAID / CANCELLED` | HMAC-SHA256 (`timingSafeEqual`) + replay window `<= 300s` |
| **AI Support** | `POST /api/ai/support-assist` | Đề xuất hỗ trợ / giảm giá / hoàn tiền có guardrail | Prompt-injection blocker + deterministic policy ceiling |
| **QA Oracle** | `GET /qa/oracle/summary` | Đối soát tồn kho, đếm đơn, kiểm tra ledger độc lập | `X-QA-Role: read-only` (chặn write `405`) |

## 4. Data Model & Critical Invariants

| Table | Key Constraints | Business Invariant |
| :--- | :--- | :--- |
| `products` | `PRIMARY KEY (sku)`, `CHECK(stock >= 0)`, `CHECK(price_cents > 0)` | Tồn kho không bao giờ âm dưới mọi tải đồng thời |
| `coupons` | `PRIMARY KEY (code)`, `CHECK(discount_type IN ('PERCENT','FLAT'))` | `SAVE10` (`min 50000`, `10%`, `cap 25000`), `FLAT5K` (`min 20000`, `5000`), `EXPIRED50` |
| `orders` | `CHECK(status IN ('PENDING','PAID','CANCELLED'))`, `CHECK(total_cents >= 0)` | Không có đơn hàng tổng tiền âm; state transition một chiều |
| `idempotency_keys` | `PRIMARY KEY (idempotency_key)`, `UNIQUE (order_id)` | Cùng key + cùng payload -> replay `200`; khác payload -> `409` |
| `webhook_events` | `PRIMARY KEY (event_id)`, `FK (order_id)` | Deduplicate webhook replay, không ghi trùng ledger |
| `audit_ledger` | `FK (order_id)`, `CHECK(amount_cents >= 0)` | Mọi thay đổi đơn hàng / thanh toán đều có dấu vết bất biến |

## 5. Quality Verification Commands

```bash
# Chạy toàn bộ 4 automated test suites (API, DB Oracle, UI Contract, CT-AI Guardrail)
npm test

# Chạy riêng từng tầng kiểm thử
npm run test:api
npm run test:db
npm run test:ui
npm run test:ai
```

## 6. Related Workspace Files

- Quy tắc bất di bất dịch của AI QA Agent: [`RULES.md`](./RULES.md)
- Kho tri thức & bài học vận hành có hạn sử dụng: [`KNOWLEDGE.md`](./KNOWLEDGE.md)
- Ticket hiện tại: [`../01-ticket-intake.md`](../01-ticket-intake.md)
