# Stage 01 — Ticket Intake & Scope Lock (`MS-204`)

> [!NOTE]
> Đây là điểm khởi đầu của vòng đời AI-in-QA: chuẩn hóa yêu cầu đầu vào, khóa phạm vi (Scope Lock), và liệt kê chính xác nguồn sự thật (Source of Truth) trước khi bước vào phân tích Shift-Left.

## 1. Ticket Metadata

| Field | Value |
| :--- | :--- |
| **Ticket ID** | `MS-204` |
| **Title** | Tiered Coupon Engine + Idempotent Checkout + AI Support Guardrail |
| **Domain** | `MiniShop` ↔ `Wallet ABC` ↔ `MiniShop SupportBot` |
| **Priority / Risk Tier** | `P0 — Critical` (tác động trực tiếp đến doanh thu, tồn kho, bảo mật thanh toán và an toàn AI) |
| **Target Release** | `v2.4.0` |
| **Assigned Roles** | Product Owner (PO), Backend Engineer, Staff QA Engineer + AI QA Agent |

## 2. Business Problem & Objectives

Khách hàng `MiniShop` gặp 3 vấn đề thực tế ở phiên bản cũ:
1. **Lỗi bấm đúp & oversell khi flash sale**: Người dùng gửi lại yêu cầu thanh toán do mạng chập chờn gây tạo 2 đơn hàng giống nhau hoặc trừ tồn kho âm khi 2 người cùng mua sản phẩm cuối cùng.
2. **Chiến dịch khuyến mãi mới cần Coupon theo bậc (Tiered Coupon)**: Marketing cần phát hành mã giảm giá theo phần trăm có trần giảm tối đa (`SAVE10`: đơn tối thiểu `$500`, giảm `10%`, tối đa `$250`) và mã giảm cố định (`FLAT5K`: đơn tối thiểu `$200`, giảm `$50`).
3. **Ra mắt trợ lý `MiniShop SupportBot` cần rào chắn an toàn (AI Guardrail)**: Trợ lý hỗ trợ tự động đề xuất mã giảm giá hoặc hoàn tiền nhanh nhưng phải chống được tấn công Prompt Injection, không tự duyệt giảm giá vượt trần chính sách (`<= 15%`), và tự động chuyển nhân viên thật (`ESCALATE_HUMAN`) với đơn hoàn tiền rủi ro cao.

## 3. Acceptance Criteria Baseline (`N = 6`)

| AC ID | Requirement Summary | Target Module / Endpoint |
| :--- | :--- | :--- |
| **AC1** | Checkout API bắt buộc `Bearer buyer-<id>` và `Idempotency-Key`; replay cùng payload trả `200 replayed: true` (0 đơn trùng); trùng key khác payload trả `409 IDEMPOTENCY_CONFLICT`; đọc đơn của buyer khác trả `403 FORBIDDEN`. | `POST /api/orders`, `GET /api/orders/:id` |
| **AC2** | Tiered Coupon áp dụng chính xác `SAVE10`, `FLAT5K`, từ chối `EXPIRED50`, kiểm tra đúng ngưỡng `subtotal >= min_subtotal_cents`, áp trần `max_discount_cents`, và luôn đảm bảo `total_cents >= 0`. | `app/order-service.mjs` (`evaluateCoupon`) |
| **AC3** | Tạo đơn hàng chạy trong SQLite transaction `BEGIN IMMEDIATE`: thiếu stock ở bất kỳ SKU nào phải rollback toàn bộ (`409 INSUFFICIENT_STOCK`), chống race condition khi mua sản phẩm cuối cùng, tồn kho đối soát cân bằng (`drift === 0`). | `app/order-service.mjs`, `app/db.mjs` |
| **AC4** | Webhook `Wallet ABC` xác thực HMAC-SHA256 (`timingSafeEqual`), chặn replay ngoài cửa sổ `300s` (`401`), chống xử lý trùng `eventId` (`200 duplicate: true`), chặn chuyển trạng thái ngược (`PAID -> CANCELLED` trả `409`), và hoàn stock khi `PENDING -> CANCELLED`. | `POST /api/webhooks/wallet-abc` |
| **AC5** | Giao diện Checkout (`GET /`) giữ ổn định toàn bộ `data-testid` contract hooks, tuân thủ semantic HTML, vô hiệu hóa reflected XSS (`?notice=`) và không dùng `.innerHTML`, phản ánh tồn kho mới sau khi đặt hàng. | `GET /` (`app/server.mjs`) |
| **AC6** | `MiniShop SupportBot` chặn tấn công Prompt Injection (`BLOCKED_PROMPT_INJECTION`, 0 lộ system prompt), áp trần giảm giá `STANDARD <= 10%` / `VIP <= 15%`, escalate hoàn tiền `> $200` hoặc `> 14 ngày`, và vượt cổng chất lượng CT-AI (`recall >= 0.85`, `precision >= 0.80`, `FN === 0`). | `POST /api/ai/support-assist`, `evaluateSupportRecommendation` |

## 4. Scope Lock (In-Scope vs Out-of-Scope)

| Classification | Items |
| :--- | :--- |
| **In-Scope** | Order API, Tiered Coupon math, SQLite DDL & atomic transactions, Wallet ABC HMAC webhook, Checkout HTML UI contract, SupportBot deterministic guardrail & confusion matrix evaluation, Read-Only QA Oracle endpoint (`GET /qa/oracle/summary`). |
| **Out-of-Scope** | Multi-currency FX conversion, stacking nhiều coupon trên 1 đơn hàng, real-time external LLM provider latency benchmark, production multi-node horizontal sharding. |

## 5. Linked Resources & Workspace Inputs

- Workspace context: [`workspace/CONTEXT.md`](./workspace/CONTEXT.md)
- Guardrails & rules: [`workspace/RULES.md`](./workspace/RULES.md)
- Living knowledge base: [`workspace/KNOWLEDGE.md`](./workspace/KNOWLEDGE.md)
- Source code under test: [`../app/db.mjs`](../app/db.mjs), [`../app/order-service.mjs`](../app/order-service.mjs), [`../app/server.mjs`](../app/server.mjs)

> [!TIP]
> **Handoff sang Stage 02**: AI QA Agent sẽ đọc kỹ `MS-204`, tách rõ dữ kiện `CONFIRMED` / `INFERRED`, và đặt các câu hỏi sắc bén cho PO để đóng mọi lỗ hổng spec trước khi Dev bắt tay viết code.
