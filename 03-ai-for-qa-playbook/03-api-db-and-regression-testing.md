# 03 — AI cho Kiểm thử API, Database & Diff-Aware Regression

> **Mục tiêu chương này:** Ứng dụng AI ở tầng xương sống kỹ thuật của hệ thống: sinh bộ kiểm thử API sâu từ OpenAPI/Swagger (kèm idempotency, concurrency, webhook HMAC và Independent Data Oracle), kiểm thử Database bằng SQL đối soát an toàn (tránh bẫy JOIN fan-out & sự cố xóa dữ liệu), và vận hành Diff-Aware Regression kèm phân loại Flaky Test có kỷ luật.

---

## 1. AI cho Kiểm thử API (API Testing)

### 1.1 Từ OpenAPI/Swagger → Risk Matrix → Executable Tests

Thay vì bảo AI *"tạo test cho tất cả 40 endpoint"*, hãy cho AI đọc `openapi.yaml` và phân loại endpoint theo mức độ rủi ro giao dịch trước:

1. **Money / State-Changing Endpoints** (`POST /orders`, `POST /wallets/debit`, `POST /webhooks/wallet-abc`): Kiểm tra đủ Happy Path, Negative, Boundary, Idempotency, Concurrency, AuthZ (IDOR), và Signature Verification.
2. **Read / Query Endpoints** (`GET /orders/{id}`, `GET /vouchers`): Tập trung vào phân quyền xem chéo dữ liệu người khác (BOLA/IDOR), pagination edge cases, filter injection, và schema contract.

### 1.2 Năm hạng mục API Test mà AI rất giỏi sinh nhưng QA phải nhắc rõ trong Prompt

| Hạng mục | Ví dụ thực chiến trên `MiniShop` & `Wallet ABC` | Lỗi thật thường bắt được |
| --- | --- | --- |
| **Negative & Schema Boundary** | `qty = 0`, `qty = -1`, `unitPrice = 999999999999`, trường thừa không khai báo, kiểu chuỗi thay vì số | Server trả `500 Internal Server Error` thay vì `400/422` có mã lỗi rõ ràng |
| **Idempotency** | Gửi lại `POST /orders` đúng cùng `Idempotency-Key` 3 lần (cả cùng payload và **khác payload**) | Trừ tiền 2 lần hoặc trả `201` mới thay vì replay kết quả cũ / `409 Conflict` khi đổi payload |
| **Concurrency / Race Condition** | Bắn 5 request `POST /wallets/debit` song song khi số dư chỉ đủ cho 1 lần trừ | Số dư bị âm (Lost Update / thiếu row lock hoặc optimistic lock) |
| **Webhook HMAC & Replay** | Giả lập `POST /webhooks/wallet-abc` với chữ ký HMAC-SHA256 sai, timestamp cũ hơn 5 phút, hoặc gửi lặp cùng `event_id` | Hệ thống chấp nhận webhook giả mạo hoặc cộng tiền đơn hàng 2 lần |
| **AuthZ / IDOR** | User B dùng token hợp lệ gọi `GET /orders/{order_id_of_user_A}` hoặc `POST /orders/{id_A}/cancel` | Lộ thông tin đơn hàng hoặc hủy được đơn của người khác |

### 1.3 Nguyên tắc **Independent Data Oracle** (Chống lỗi tự kiểm chứng bằng chính bug của hệ thống)

> [!IMPORTANT]
> **Đừng bao giờ để AI lấy công thức từ chính code backend để viết assertion!** Nếu backend viết nhầm `discount = (subtotal + shipping) * 0.2`, và AI đọc code backend rồi copy y nguyên công thức đó sang test file, bài test sẽ **XANH GIẢ** mãi mãi.
> Luôn cung cấp **PRD / Business Rule độc lập** để AI xây **Independent Oracle** tính tay giá trị kỳ vọng (hoặc bảng fixture đối chiếu độc lập).

### 1.4 Ví dụ Code: Playwright API Test cho Webhook HMAC & Independent Oracle

```typescript
// tests/api/wallet-webhook.spec.ts
import crypto from 'node:crypto';
import { test, expect } from '@playwright/test';

const WEBHOOK_SECRET = process.env.WALLET_ABC_TEST_SECRET ?? 'test-secret-staging';

function signPayload(rawBody: string, timestamp: string): string {
  return crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');
}

test.describe('Wallet ABC Payment Webhook Security & Idempotency', () => {
  test('rejects tampered HMAC signature with 401 and keeps order PENDING', async ({ request }) => {
    const rawBody = JSON.stringify({ event_id: 'evt_tamper_01', order_id: 'ORD-9001', amount: 185000, status: 'PAID' });
    const ts = String(Math.floor(Date.now() / 1000));

    const res = await request.post('/api/v1/webhooks/wallet-abc', {
      headers: {
        'Content-Type': 'application/json',
        'X-Wallet-Timestamp': ts,
        'X-Wallet-Signature': 'invalid_signature_deadbeef',
      },
      data: rawBody,
    });

    expect(res.status()).toBe(401);

    // Independent state check: verify order did NOT flip to PAID
    const orderRes = await request.get('/api/v1/orders/ORD-9001');
    expect(orderRes.status()).toBe(200);
    expect((await orderRes.json()).status).toBe('PENDING_PAYMENT');
  });

  test('processes duplicate valid webhook event_id idempotently (single credit)', async ({ request }) => {
    const rawBody = JSON.stringify({ event_id: 'evt_dup_01', order_id: 'ORD-9002', amount: 185000, status: 'PAID' });
    const ts = String(Math.floor(Date.now() / 1000));
    const sig = signPayload(rawBody, ts);

    const headers = {
      'Content-Type': 'application/json',
      'X-Wallet-Timestamp': ts,
      'X-Wallet-Signature': sig,
    };

    const first = await request.post('/api/v1/webhooks/wallet-abc', { headers, data: rawBody });
    const second = await request.post('/api/v1/webhooks/wallet-abc', { headers, data: rawBody });

    expect(first.status()).toBe(200);
    expect(second.status()).toBe(200);
    expect((await second.json()).deduplicated).toBe(true);
  });
});
```

Với team dùng **Postman / Newman**, bạn có thể giao AI sinh Collection JSON + test script và chạy qua CLI trong CI:
```bash
newman run collections/minishop-checkout.postman_collection.json \
  -e environments/staging.postman_environment.json \
  --reporters cli,junit \
  --reporter-junit-export test-results/api-newman-junit.xml
```

---

## 2. AI cho Kiểm thử Database (Database Testing & SQL Reconciliation)

Một API trả về HTTP `200 OK` chưa bao giờ là bằng chứng đủ cho các luồng tài chính/đơn hàng. AI kết hợp với **Read-Only DB MCP** (hoặc chạy SQL audit script trên Staging) cực kỳ hữu ích ở 4 bài toán:

1. **Post-Action Verification:** Xác minh sau khi gọi API, bản ghi thực sự được tạo đúng trạng thái, đúng timestamp UTC, không sinh bản ghi mồ côi.
2. **Schema & Migration Validation:** So sánh file migration SQL mới với yêu cầu nghiệp vụ (đủ `FOREIGN KEY`, `NOT NULL`, `CHECK (amount >= 0)`, `UNIQUE (user_id, voucher_id)`, có index chống full-table scan không, migration có an toàn khi rollback không).
3. **Positive & Negative Control Reconciliation:** Không chỉ kiểm tra *"đơn đúng đã vào DB"*, mà còn kiểm tra **Negative Control** — *"những đơn lỗi/hủy tuyệt đối không được xuất hiện trong sổ cái thanh toán"*.
4. **Phát hiện bẫy JOIN Fan-Out** (một lỗi cực kỳ phổ biến khi chính AI hoặc Dev viết câu SQL tổng hợp sai!).

### 2.1 Cạm bẫy kinh điển: JOIN Fan-Out làm phồng tổng tiền

Giả sử 1 đơn hàng (`orders`) có 3 dòng sản phẩm (`order_items`) và 2 bản ghi thanh toán (`payments`). Nếu AI viết câu SQL naive:

```sql
-- SAI NGHIÊM TRỌNG: JOIN trực tiếp 2 bảng 1-N cùng lúc gây tích Descartes (3 x 2 = 6 dòng)!
SELECT o.id, SUM(oi.line_total) AS items_sum, SUM(p.paid_amount) AS paid_sum
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN payments p ON p.order_id = o.id
WHERE o.id = 'ORD-9002'
GROUP BY o.id;
```

Kết quả `items_sum` bị nhân đôi (×2) và `paid_sum` bị nhân ba (×3) — dẫn tới báo lệch sổ cái giả hoặc che giấu lệch thật!

**Cách viết chuẩn (Pre-aggregate bằng CTE trước khi JOIN):**

```sql
-- ĐÚNG: Tổng hợp độc lập từng bảng con trước khi đối soát
WITH item_totals AS (
  SELECT order_id, SUM(line_total) AS expected_subtotal
  FROM order_items
  WHERE order_id = 'ORD-9002'
  GROUP BY order_id
),
payment_totals AS (
  SELECT order_id, SUM(paid_amount) AS total_paid
  FROM payments
  WHERE order_id = 'ORD-9002' AND status = 'CAPTURED'
  GROUP BY order_id
)
SELECT
  o.id,
  o.status,
  COALESCE(i.expected_subtotal, 0) - o.discount_amount + o.shipping_fee AS oracle_payable,
  COALESCE(p.total_paid, 0) AS ledger_paid,
  (COALESCE(i.expected_subtotal, 0) - o.discount_amount + o.shipping_fee) - COALESCE(p.total_paid, 0) AS diff
FROM orders o
LEFT JOIN item_totals i ON i.order_id = o.id
LEFT JOIN payment_totals p ON p.order_id = o.id
WHERE o.id = 'ORD-9002'
LIMIT 10;
```

### 2.2 Quy trình & Rào chắn An toàn SQL (SQL Safety Guardrails)

```mermaid
flowchart TD
    Q["AI sinh câu SQL kiểm thử"] --> Check1{"Có chứa DDL/DML (INSERT/UPDATE/DELETE/DROP/ALTER)?"}
    Check1 -->|"Có"| Block["CHẶN NGAY: Yêu cầu Snapshot + Human Approval trên Staging cục bộ"]
    Check1 -->|"Không (Pure SELECT)"| Check2{"Có WHERE + LIMIT <= 100 và tránh JOIN 1-N fan-out?"}
    Check2 -->|"Không"| Rewrite["Bắt AI sửa lại query dùng CTE + LIMIT"]
    Check2 -->|"Có"| Run["Chạy qua DB User Read-Only (Staging)"]
    Run --> Control["Kiểm tra cả Positive Control & Negative Control"]
```

> [!CAUTION]
> **5 Luật sắt khi dùng AI truy vấn Database:**
> 1. Tài khoản DB của Agent chỉ có quyền **`SELECT`** (Read-Only role ở tầng Database, không chỉ nhắc bằng lời trong prompt).
> 2. **Tuyệt đối không kết nối Production DB.**
> 3. Mọi câu `SELECT` phải có `LIMIT` (mặc định `<= 100`) và `statement_timeout` (ví dụ `5000ms`) để không làm nghẽn Staging.
> 4. Cấm tuyệt đối mọi câu lệnh `DDL/DML` (`INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `ALTER`) từ AI trừ khi chạy trong container test cục bộ có snapshot/restore rõ ràng và có xác nhận thủ công.
> 5. Luôn kiểm tra cardinality trước khi tin kết quả `SUM()` hoặc `COUNT()` (phòng bẫy JOIN fan-out).

---

## 3. AI cho Kiểm thử Hồi quy (Diff-Aware Regression & Flaky Test Triage)

Chạy toàn bộ 1.200 test case cho một PR chỉ sửa 1 dòng CSS mất 40 phút và đốt tài nguyên CI. Ngược lại, chọn test hồi quy theo cảm tính lại dễ để lọt lỗi nghiêm trọng. AI giải quyết bài toán này bằng **Diff-Aware Test Selection** có quy tắc leo thang (auto-escalation) rõ ràng.

### 3.1 Năm chiến lược chọn Test Hồi quy theo `git diff` (Strategies A–E)

| Chiến lược | Khi nào kích hoạt | Phạm vi Test chạy | Mục tiêu |
| --- | --- | --- | --- |
| **Strategy A — Targeted Unit/API** | Chỉ đổi logic nội bộ 1 service nhỏ, không đổi contract/schema | Test trực tiếp của module đó + contract tests liên quan | Phản hồi < 3 phút trên PR |
| **Strategy B — Dependency Graph Slice** | Đổi shared library, helper tính giá, hoặc component UI dùng chung | Tất cả consumer modules phụ thuộc vào file thay đổi + smoke E2E | Bắt lỗi lan truyền (blast radius) |
| **Strategy C — Contract & Consumer-Driven** | Đổi OpenAPI schema, event payload, hoặc Webhook format | Toàn bộ API contract tests + integration tests giữa `MiniShop` và `Wallet ABC` | Chống vỡ tương thích ngược |
| **Strategy D — Risk-Weighted Critical Path** | Đổi nhẹ cấu hình, feature flag, hoặc hotfix cần release gấp | Top 20 kịch bản doanh thu cốt lõi (Checkout, Payment, Auth, Refund) | Bảo vệ luồng sinh tiền nhanh nhất |
| **Strategy E — Full Regression Escalation** | Kích hoạt tự động bởi quy tắc leo thang bên dưới | Toàn bộ Regression Suite (API + DB + UI E2E + Migration) | Không để sót lỗi hệ thống |

### 3.2 Quy tắc Tự động Leo thang sang Strategy E (Auto-Escalation Rules)

AI **không được phép** tự ý cắt giảm về Strategy A/B nếu `git diff` chạm vào bất kỳ vùng đỏ nào sau đây:

```mermaid
flowchart LR
    Diff["git diff (PR / Release)"] --> Red{"Chạm Auth / Payment / DB Migration / Lockfile / Global Middleware?"}
    Red -->|"Có"| Full["Bắt buộc Leo thang: Strategy E (Full Regression)"]
    Red -->|"Không"| Shared{"Chạm Shared Library / API Contract?"}
    Shared -->|"Có"| B["Strategy B + C (Dependency + Contract Slice)"]
    Shared -->|"Không"| A["Strategy A (Targeted Tests) + Smoke Gate"]
```

### 3.3 Phân loại Flaky Test (`Passed 1st try` vs `Flaky Retry-Pass` vs `Consistent Failure`)

Một trong những "căn bệnh" khiến CI mất uy tín nhất là tự động retry 2 lần rồi gắn màu xanh lá khi lần 2 pass. Nếu không tách riêng nhóm **Flaky Retry-Pass**, đội ngũ sẽ mù hoàn toàn trước sự mục nát của bộ test.

| Trạng thái phân loại | Định nghĩa | Hành động của AI + QA |
| --- | --- | --- |
| **`Passed 1st try`** | Pass ngay ở lần chạy đầu tiên | Tín hiệu xanh sạch (True Green) |
| **`Flaky Retry-Pass`** | Fail lần 1, Pass ở lần retry 2/3 | **KHÔNG gộp vào True Green!** Đưa vào danh sách Quarantine Watch; AI tự đọc trace so sánh lần fail vs lần pass (thường do race condition UI, shared test data, timeout mạng) |
| **`Consistent Failure`** | Fail liên tục qua tất cả các lần retry | Chặn merge; AI chạy Root-Cause Triage so sánh stack trace với `git diff` |

### 3.4 Tỉa gọn & Chống trùng lặp Regression Suite (Suite Pruning)

Mỗi tháng một lần, hãy giao AI phân tích báo cáo coverage + lịch sử chạy CI 30 ngày để đề xuất cắt tỉa:
- **Gộp test trùng lớp tương đương:** Xóa các UI E2E test kiểm tra cùng một luồng chỉ khác text đầu vào mà đã có API test phủ kín.
- **Nhận diện "Zombie Tests":** Test chạy suốt 6 tháng chưa bao giờ fail dù code bên dưới đổi liên tục — rất có thể đang là test xanh giả (assertion yếu hoặc bị mock quá đà).

### Lệnh thực chiến song song trên 3 công cụ

#### OpenAI Codex
```bash
codex exec --model standard "Chạy git diff origin/main...HEAD --stat và phân tích blast radius.
Áp dụng Strategies A-E + Auto-Escalation Rules:
1) Xác định chiến lược hồi quy phù hợp và giải thích lý do.
2) Xuất danh sách chính xác các lệnh npx playwright test cần chạy.
3) Nếu chạm migration/auth/payment, bắt buộc gắn cờ ESCALATE_FULL_REGRESSION."
```

#### Claude Code
```text
Hãy phân tích diff giữa nhánh hiện tại và `main`, đồng thời đọc file báo cáo `test-results/playwright-report.json`:
1. Áp dụng bảng Strategies A–E để chọn tập regression tối ưu (kiểm tra kỹ Auto-Escalation Rules).
2. Tách riêng báo cáo thành 3 nhóm: `Passed 1st try`, `Flaky Retry-Pass`, và `Consistent Failure`.
3. Với mỗi bài `Flaky Retry-Pass`, chỉ ra nguyên nhân gốc nghi ngờ từ trace log (locator race, shared account state, hay network timeout).
```

#### Google Antigravity
```text
Chạy workflow kiểm thử hồi quy cho nhánh hiện tại:
- Bước 1: Quét `git diff` và sinh Artifact `regression-selection-plan.md` theo Strategies A–E.
- Bước 2: Dùng Read-Only DB MCP kiểm tra toàn bộ file migration mới (nếu có) bằng SQL checklist (FK, CHECK, chống JOIN fan-out).
- Bước 3: Chạy tập test đã chọn và tạo bảng tổng hợp phân tách `Passed 1st try` vs `Flaky Retry-Pass`.
```

> [!TIP]
> Lưu kết quả chọn lọc Diff-Aware Regression kèm lý do vào PR comment giúp cả Dev lẫn QA Lead nhìn rõ: *"Vì sao PR này chỉ cần chạy 14 test thay vì 400 test, và những vùng rủi ro nào đã được xác nhận không bị ảnh hưởng."*

---

| Điều hướng | Liên kết |
| --- | --- |
| **← Chương trước** | [02 — MCP Connectors & Tooling](./02-mcp-connectors-and-tooling.md) |
| **Chương tiếp theo** | [04 — QA PR Review & CI/CD Integration →](./04-pr-review-and-cicd-integration.md) |
