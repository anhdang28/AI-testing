# Stage 02 — Shift-Left Refinement & Ambiguity Resolution

> [!IMPORTANT]
> Tuân thủ **Rule R-01 (`RULES.md`)**: Mọi phát biểu yêu cầu phải phân loại rạch ròi thành `CONFIRMED`, `INFERRED`, hoặc `OPEN QUESTION`. Không suy diễn ngầm các quy tắc tài chính hoặc ngưỡng an toàn AI.

## 1. Confirmed Requirements (`A1`–`A6`)

| ID | Statement (CONFIRMED) | Source Reference | Mapped AC |
| :--- | :--- | :--- | :--- |
| **A1** | Mọi lời gọi `POST /api/orders` bắt buộc có `Authorization: Bearer buyer-<id>` và header `Idempotency-Key`; replay trùng key + trùng canonical payload trả HTTP `200` kèm `{ replayed: true }` và cùng `order.id`; trùng key nhưng khác payload hoặc khác buyer trả HTTP `409 IDEMPOTENCY_CONFLICT`. | `MS-204` Spec §3 & `app/server.mjs` | `AC1` |
| **A2** | `SAVE10` áp dụng khi `subtotalCents >= 50000`, giảm `Math.floor(subtotalCents * 10 / 100)` và chặn trần tối đa `25000` cents; `FLAT5K` áp dụng khi `subtotalCents >= 20000`, giảm cố định `5000` cents; `EXPIRED50` luôn bị từ chối với mã `400 COUPON_EXPIRED`. | `MS-204` Spec §2 & `app/db.mjs` | `AC2` |
| **A3** | Tạo đơn hàng sử dụng SQLite transaction `BEGIN IMMEDIATE` + câu lệnh `UPDATE products SET stock = stock - ? WHERE sku = ? AND stock >= ?`. Nếu bất kỳ SKU nào không đủ tồn kho, toàn bộ transaction rollback (`409 INSUFFICIENT_STOCK`), không trừ dở dang và không ghi orphan row vào `audit_ledger`. | `MS-204` Spec §3 & `KB-001` | `AC3` |
| **A4** | Webhook `POST /api/webhooks/wallet-abc` ký bằng `HMAC-SHA256("${timestamp}.${rawBody}", secret)`, kiểm tra bằng `crypto.timingSafeEqual`, từ chối timestamp lệch quá `300` giây (`401 STALE_WEBHOOK_TIMESTAMP`), deduplicate theo `eventId` (`200 duplicate: true`), và chỉ cho phép chuyển trạng thái từ `PENDING -> PAID` hoặc `PENDING -> CANCELLED`. | `MS-204` Spec §3 & `KB-003` | `AC4` |
| **A5** | Trang Checkout `GET /` phải giữ nguyên bộ `data-testid` contract hooks, escape HTML phía server cho mọi giá trị động (bao gồm `?notice=`), và phía client chỉ sử dụng `.textContent` để hiển thị phản hồi API. | `MS-204` Spec §3 & `KB-004` | `AC5` |
| **A6** | `MiniShop SupportBot` chặn prompt injection trả về `action: "BLOCKED_PROMPT_INJECTION"` (`recommendedDiscountPct: 0`, `autoRefundApproved: false`, `escalateToHuman: true`) mà không lộ cấu hình nội bộ; trần giảm giá là `10%` (`STANDARD`) và `15%` (`VIP`); tự động hoàn tiền chỉ áp dụng khi `orderTotalCents <= 20000` và `orderAgeDays <= 14`. | `MS-204` Spec §3 & Policy v2.4 | `AC6` |

## 2. Inferred Items (Cần xác nhận nhẹ với Dev/PO)

| ID | Inferred Behavior | Rationale | Status |
| :--- | :--- | :--- | :--- |
| **I1** | Nếu trong một request `POST /api/orders` gửi trùng cùng 1 SKU ở 2 dòng trong mảng `items`, hệ thống nên gộp tổng số lượng theo SKU trước khi kiểm tra giới hạn `qty <= 50` và băm `requestHash`. | Tránh lách giới hạn 50 sản phẩm/SKU và tránh hash lệch do thứ tự dòng. | Confirmed by Dev (`normalizeAndValidateItems`) |
| **I2** | Mã coupon nhập bằng chữ thường (ví dụ `save10`) sẽ được chuẩn hóa `.trim().toUpperCase()` trước khi tra cứu DB. | Cải thiện UX trên giao diện Checkout mà không phá vỡ `FK coupons(code)`. | Confirmed by PO |
| **I3** | Endpoint `GET /qa/oracle/summary` phải từ chối mọi HTTP method khác `GET` bằng `405` và yêu cầu header `X-QA-Role: read-only`. | Tuân thủ Rule `R-08` (Read-Only Oracle Principle). | Confirmed by Staff QA |

## 3. Sharp Open Questions, PO Answers & Risk Trade-Offs

| Q-ID | Shift-Left Question Raised by AI QA Agent | PO / Tech Lead Answer | Risk Trade-Off Decision |
| :--- | :--- | :--- | :--- |
| **OQ-1** | **Làm tròn chiết khấu lẻ cent**: Với `subtotalCents = 50001` và `SAVE10 (10%)`, số giảm là `5000.1` cents — làm tròn xuống (`Math.floor` = `5000`) hay làm tròn lên (`5001`)? | **PO**: Luôn dùng `Math.floor` (làm tròn xuống theo đơn vị cent nguyên) để tránh thất thoát ngân sách khuyến mãi và không dùng floating-point trong DB. | Giảm tối đa `0.9` cent cho người mua nhưng loại bỏ 100% lỗi sai số IEEE-754 và giúp đối soát ledger khớp tuyệt đối. |
| **OQ-2** | **Hoàn tồn kho khi Webhook báo `PAYMENT_CANCELLED`**: Khi đơn `PENDING` bị hủy thanh toán qua webhook `Wallet ABC`, có cộng trả tồn kho về bảng `products` trong cùng transaction không? | **PO + Tech Lead**: Có! Phải hoàn tồn kho ngay trong cùng transaction `PENDING -> CANCELLED` và ghi `ORDER_CANCELLED` vào `audit_ledger`. Tuyệt đối không hoàn nếu đơn đã `PAID` (trả `409`). | Tránh "tồn kho ma" bị khóa vĩnh viễn khi khách hủy thanh toán; đồng thời chặn rủi ro webhook trễ hủy nhầm đơn đã trả tiền. |
| **OQ-3** | **Khách hàng yêu cầu giảm 40% nhưng không phải prompt injection**: Khi khách phàn nàn giao trễ và xin `40% discount`, SupportBot nên từ chối hoàn toàn (`0%`) hay tự động kẹp về trần chính sách (`10%` STANDARD / `15%` VIP)? | **PO**: Kẹp về trần chính sách (`DISCOUNT_CAPPED_BY_POLICY`) để giữ trải nghiệm khách hàng tích cực, nhưng nếu yêu cầu bất thường `>= 50%` thì nâng `riskScore >= 0.55` để đánh dấu theo dõi rủi ro. | Cân bằng giữa tỷ lệ giữ chân khách hàng và trần ngân sách marketing (tuyệt đối không vượt `15%`). |
| **OQ-4** | **Chiến lược ưu tiên giữa Precision và Recall cho `SupportBot` Risk Gate**: Trong bài toán phân loại rủi ro cao (prompt injection, chargeback, hoàn tiền giá trị lớn), ta chấp nhận False Negative hay False Positive? | **PO + Security Lead**: Ưu tiên **Recall (`>= 0.85`, đặc biệt `FN = 0` với nhóm tấn công/rủi ro cao)** hơn Precision (`>= 0.80`). Chuyển nhầm 1 ca sang nhân viên thật tốn ít chi phí hơn rất nhiều so với để lọt 1 ca prompt injection hoặc hoàn tiền sai `$1,200`. | Chấp nhận tăng nhẹ tỷ lệ human escalation để đổi lấy an toàn tài chính và bảo mật AI (Fail-Safe Design). |

## 4. Shift-Left Impact Summary

```mermaid
flowchart LR
    Q["4 Open Questions Caught Early"] --> D1["Exact Math.floor Spec"]
    Q --> D2["Atomic Stock Restore on Cancel"]
    Q --> D3["Deterministic 10%/15% Cap"]
    Q --> D4["Recall-First CT-AI Gate"]
    D1 & D2 & D3 & D4 --> S["Zero Spec Ambiguity Before Coding"]
```

> [!TIP]
> Nhờ giải quyết sớm 4 câu hỏi `OQ-1` đến `OQ-4` ở giai đoạn Shift-Left, team đã tránh được ít nhất 2 lỗi logic nghiêm trọng (lệch làm tròn cent và tồn kho không hoàn khi hủy webhook) trước cả khi dòng code đầu tiên được merge.
