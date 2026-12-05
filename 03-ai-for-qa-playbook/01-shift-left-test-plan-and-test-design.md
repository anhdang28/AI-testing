# 01 — Shift-Left Testing, Test Plan & Test Case Design (Manual → Automation)

> **Mục tiêu chương này:** Dùng AI Agent ngay từ giai đoạn phân tích yêu cầu (trước khi Dev viết dòng code đầu tiên) để bắt lỗ hổng nghiệp vụ, lập Risk-Based Test Plan sắc nét, thiết kế bộ Manual Test Case tinh gọn không trùng lặp, chuyển hóa sang Automation Test sạch, và chạy **2-Pass Adversarial Review** để triệt tiêu "test xanh giả".

---

## 1. Shift-Left Requirement Review: Phân loại `CONFIRMED` vs `INFERRED` vs `OPEN QUESTIONS`

Sai lầm lớn nhất khi dùng AI đọc PRD/Spec là yêu cầu: *"Đọc spec này và viết 50 test case cho tôi"*. Nếu spec đang thiếu edge case, AI sẽ **tự bịa ra giả định (silent hallucination)** và viết test case dựa trên điều không hề tồn tại trong yêu cầu thật.

Giải pháp chuẩn QA là ép AI thực hiện **Requirement Triaging** trước khi sinh bất kỳ test case nào, tách mọi thông tin vào đúng 3 nhóm:

| Nhãn | Định nghĩa | Hành động của QA |
| --- | --- | --- |
| **`CONFIRMED`** | Quy tắc được nêu tường minh trong PRD, Figma, API contract hoặc `RULES.md` (có trích dẫn nguồn cụ thể) | Dùng trực tiếp làm **Expected Result / Test Oracle** |
| **`INFERRED`** | Điều AI suy luận hợp lý từ chuẩn ngành hoặc hành vi hiện tại của hệ thống, nhưng **chưa có câu chữ xác nhận** trong spec mới | Đánh dấu màu vàng; tuyệt đối không khóa làm oracle cứng khi chưa chốt |
| **`OPEN QUESTIONS`** | Điểm mâu thuẫn, thiếu biên giá trị, thiếu xử lý lỗi/concurrency hoặc thiếu phân quyền | Gửi nhóm câu hỏi gọn cho PM/BA/Dev **ngay buổi refinement** (batch 1 lần, không hỏi lắt nhắt) |

### Ví dụ thực chiến trên `MiniShop` — Tính năng Voucher Giảm Giá Checkout

Giả sử PRD ghi ngắn gọn:
> *"Khách hàng áp dụng mã `SAVE20` sẽ được giảm 20% cho đơn từ 200.000đ trở lên. Mỗi tài khoản dùng tối đa 1 lần."*

Khi chạy Shift-Left Review đúng chuẩn, AI sẽ không viết test case vội mà trả về bảng bóc tách lỗ hổng:

| Nhóm | Mục phân tích | Chi tiết & Rủi ro nghiệp vụ |
| --- | --- | --- |
| `CONFIRMED` | Mức giảm & ngưỡng tối thiểu | Giảm 20% khi tổng đơn >= 200.000đ; tối đa 1 lượt/tài khoản (Nguồn: PRD mục 2.1) |
| `INFERRED` | Cách làm tròn số lẻ | Làm tròn về đồng gần nhất (ví dụ 200.003đ × 20% = 40.000,6đ → 40.001đ hay 40.000đ?) |
| `OPEN QUESTIONS` | Ngưỡng 200.000đ tính trước hay sau phí ship? | Nếu đơn 180.000đ + ship 25.000đ = 205.000đ thì có hợp lệ không? |
| `OPEN QUESTIONS` | Có mức giảm trần (max cap) không? | Nếu khách đặt đơn 50.000.000đ thì giảm tới 10.000.000đ hay bị chặn trần? |
| `OPEN QUESTIONS` | Hoàn lượt khi đơn bị hủy / thanh toán lỗi? | Nếu khách bấm đặt hàng, thanh toán `Wallet ABC` timeout và đơn chuyển `CANCELLED`, mã `SAVE20` có được trả lại không? |
| `OPEN QUESTIONS` | Race condition khi mở 2 tab cùng áp mã? | Hai request checkout gửi đồng thời cách nhau 20ms có vượt giới hạn "tối đa 1 lần" không? |

> [!TIP]
> Chỉ riêng 4 câu `OPEN QUESTIONS` ở trên thường giúp team tránh được ít nhất 2 lỗi tài chính nghiêm trọng trước khi một dòng code backend nào được viết. Đây chính là giá trị thật của **Shift-Left AI QA**.

---

## 2. Prompt Engineering cho QA: Kết hợp **C-T-R** và **4D Framework**

Để prompt cho kết quả ổn định giữa các lần chạy (giảm non-determinism theo ISTQB CT-GenAI Ch. 2), hãy áp dụng công thức **C-T-R** cho cấu trúc prompt và **4D Framework** cho tư duy cộng tác cùng AI.

### 2.1 Công thức Prompt **C-T-R** (`Context` + `Task` + `Rules`)

```markdown
# CONTEXT
- Dự án: MiniShop (E-commerce Checkout & Voucher Service).
- Tài liệu nguồn: `docs/prd-voucher-v2.md` và `api/checkout-openapi.yaml`.
- Môi trường kiểm thử: Staging, tích hợp thanh toán Wallet ABC.

# TASK
1. Đọc tài liệu nguồn và phân loại mọi yêu cầu vào 3 nhóm: `CONFIRMED`, `INFERRED`, `OPEN QUESTIONS`.
2. Lập Risk-Based Test Matrix gồm tối đa 18 test case cốt lõi (ưu tiên EP, BVA, Decision Table, State Transition).
3. Chỉ rõ kỹ thuật thiết kế test tương ứng cho từng dòng.

# RULES
- KHÔNG tự bịa expected result cho mục `OPEN QUESTIONS`; thay bằng `[TBD - chờ PM chốt]`.
- KHÔNG sinh 2 test case kiểm tra cùng một lớp tương đương (equivalence partition).
- Mỗi test case phải ghi rõ Precondition, Input cụ thể (không ghi chung chung kiểu "valid data"), và Expected Result có thể kiểm chứng bằng UI + API/DB.
- Xuất kết quả dạng Markdown table để import trực tiếp vào Test Management Tool.
```

### 2.2 Khung tư duy **4D Framework** khi làm việc với AI Agent

| Chữ D | Ý nghĩa cho QA | Cách áp dụng thực tế |
| --- | --- | --- |
| **Delegation** (Ủy thác đúng việc) | Chọn đúng việc nên giao AI và việc QA phải tự giữ | Giao AI bóc tách ma trận biên, sinh boilerplate Playwright, tổng hợp diff. QA giữ quyền chốt rủi ro, phê duyệt oracle, ra quyết định Go/No-Go |
| **Description** (Mô tả rõ ràng) | Đưa đủ ngữ cảnh, định dạng đầu ra, giới hạn phạm vi | Dùng mẫu **C-T-R**, đính kèm đường dẫn file thực tế thay vì kể miệng |
| **Discernment** (Phản biện & thẩm định) | Đánh giá đầu ra AI bằng con mắt nghi ngờ có phương pháp | Chạy **2-Pass Adversarial Review**, kiểm tra xem AI có bỏ sót negative path hoặc bịa field API không |
| **Diligence** (Cẩn trọng & tuân thủ) | Bảo vệ dữ liệu, không rò rỉ PII/NDA, ghi vết kiểm chứng | Ẩn dữ liệu khách hàng thật trước khi đưa vào prompt; lưu lại bằng chứng review vào ticket |

---

## 3. Lập Risk-Based Test Plan bằng AI

Một Test Plan dài 20 trang đầy văn mẫu không ai đọc là lãng phí. Hãy yêu cầu AI xây dựng **1-Page Risk-Based Test Plan** dựa trên ma trận `Likelihood × Impact`:

| Risk ID | Hạng mục rủi ro (`MiniShop`) | Likelihood (1–5) | Impact (1–5) | Risk Score | Chiến lược kiểm thử (Depth) |
| --- | --- | :---: | :---: | :---: | --- |
| `R-01` | Dùng trùng mã `SAVE20` qua 2 request đồng thời (race condition) | 4 | 5 | **20 (Critical)** | Automated Concurrency API Test + DB unique constraint check |
| `R-02` | Tính sai tiền sau giảm giá khi có nhiều SKU + phí ship + làm tròn | 4 | 5 | **20 (Critical)** | Decision Table + Independent Oracle tính toán độc lập |
| `R-03` | Đơn thanh toán thất bại nhưng không hoàn lượt voucher | 3 | 4 | **12 (High)** | State Transition Test (`PENDING → FAILED → REFUND_QUOTA`) |
| `R-04` | Thông báo lỗi trên mobile bị cắt chữ khi nhập sai mã | 3 | 2 | **6 (Low)** | Exploratory UI check 1 lần trên viewport 375px |

> [!NOTE]
> Khi yêu cầu AI tạo Test Plan, luôn bắt buộc có mục **Out of Scope** và **Explicit Assumptions**. Điều này giúp AI không lan man sang các module không thay đổi (ví dụ không tự ý thêm test login hoặc quên mật khẩu vào kế hoạch test Voucher).

---

## 4. Thiết kế Manual Test Case sắc nét — Chống phình to trùng lặp (Anti-Bloat)

AI rất dễ sinh ra 40 test case trông có vẻ "hoành tráng" nhưng thực chất có tới 25 case trùng lớp tương đương (ví dụ: nhập đơn 250k, 300k, 350k, 400k đều cho kết quả y hệt nhau). Hãy ép AI áp dụng đúng 4 kỹ thuật ISTQB kinh điển:

1. **Equivalence Partitioning (EP):** Chọn đúng 1 đại diện cho mỗi phân vùng hợp lệ và không hợp lệ (`< 200k`, `>= 200k`, mã hết hạn, mã sai định dạng, mã đã dùng).
2. **Boundary Value Analysis (BVA):** Chỉ đánh chính xác các giá trị biên (`199.999`, `200.000`, `200.001`; thời điểm `23:59:59` và `00:00:00` ngày hết hạn).
3. **Decision Table (DT):** Dùng cho tổ hợp điều kiện nghiệp vụ (Ví dụ: `Đủ 200k?` × `Chưa dùng mã?` × `Sản phẩm không thuộc danh mục loại trừ?` × `Còn ngân sách chiến dịch?`).
4. **State Transition (ST):** Dùng cho vòng đời voucher/đơn hàng (`AVAILABLE → RESERVED → REDEEMED`, và đường hoàn trả `RESERVED → RELEASED` khi thanh toán hủy).

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE
    AVAILABLE --> RESERVED : "Apply voucher at checkout"
    RESERVED --> REDEEMED : "Wallet ABC payment SUCCESS"
    RESERVED --> AVAILABLE : "Payment FAILED or timeout"
    REDEEMED --> AVAILABLE : "Full order refund (if policy allows)"
    RESERVED --> RESERVED : "Duplicate click (Idempotent)"
```

### Mẫu Output Manual Test Case chuẩn (Không bloat)

| TC ID | Kỹ thuật | Kịch bản | Input cụ thể | Expected Result (UI + API + DB) |
| --- | --- | --- | --- | --- |
| `TC-VCH-01` | BVA | Tổng hàng ngay dưới ngưỡng tối thiểu | `subtotal=199999`, `shipping=25000`, `code="SAVE20"` | API `422 VOUCHER_MIN_ORDER_NOT_MET`; UI hiện thông báo cần thêm `1đ`; DB không tạo bản ghi `voucher_redemptions` |
| `TC-VCH-02` | BVA | Tổng hàng đúng bằng ngưỡng tối thiểu | `subtotal=200000`, `shipping=25000`, `code="SAVE20"` | API `200`, `discount=40000`, `payable=185000`; DB tạo 1 bản ghi `status=RESERVED` |
| `TC-VCH-03` | ST / Concurrency | Hai request cùng tài khoản áp mã đồng thời | 2 parallel `POST /orders` cùng `user_id=U101`, `code="SAVE20"` | Đúng 1 request `201 Created`, 1 request `409 VOUCHER_ALREADY_USED`; DB `COUNT(*)=1` |

---

## 5. Chuyển hóa Manual Test Case → Automation Test (Playwright UI & API)

Không ném cả 20 manual test case sang UI E2E! Hãy dùng **Testing Pyramid Filter** trước khi cho AI sinh code:

- **Đẩy xuống API / Integration Layer (70–80%):** Toàn bộ BVA, Decision Table, negative validation, concurrency, tính toán chiết khấu.
- **Giữ ở UI E2E Layer (20–30%):** 1–2 luồng Happy Path end-to-end quan trọng nhất + 1 luồng hiển thị lỗi rõ ràng cho người dùng.

### Quy tắc bắt buộc khi yêu cầu AI sinh Playwright Code

```typescript
// tests/api/voucher-checkout.spec.ts
import { test, expect } from '@playwright/test';

test.describe('MiniShop Voucher BVA & Concurrency', () => {
  test('TC-VCH-01: rejects voucher when subtotal is 199,999 VND (excluding shipping)', async ({ request }) => {
    const res = await request.post('/api/v1/checkout/preview', {
      data: {
        items: [{ sku: 'SKU-BOOK-01', unitPrice: 199999, qty: 1 }],
        shippingFee: 25000,
        voucherCode: 'SAVE20',
      },
    });

    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.error.code).toBe('VOUCHER_MIN_ORDER_NOT_MET');
    expect(body.discountAmount).toBe(0);
  });

  test('TC-VCH-03: allows only one redemption under concurrent checkout requests', async ({ request }) => {
    const payload = {
      idempotencyKeyPrefix: 'race-test',
      items: [{ sku: 'SKU-BAG-02', unitPrice: 250000, qty: 1 }],
      voucherCode: 'SAVE20',
    };

    const [r1, r2] = await Promise.all([
      request.post('/api/v1/orders', {
        headers: { 'Idempotency-Key': `${payload.idempotencyKeyPrefix}-1` },
        data: payload,
      }),
      request.post('/api/v1/orders', {
        headers: { 'Idempotency-Key': `${payload.idempotencyKeyPrefix}-2` },
        data: payload,
      }),
    ]);

    const statuses = [r1.status(), r2.status()].sort();
    expect(statuses).toEqual([201, 409]);
  });
});
```

> [!WARNING]
> **Cấm tuyệt đối trong code AI sinh ra:** `waitForTimeout(3000)`, CSS selector dễ gãy kiểu `div > div:nth-child(4) > span`, hoặc assertion yếu như `expect(res.status()).toBeLessThan(500)`. Luôn ép AI dùng semantic locator (`getByRole`, `getByLabel`, `getByTestId`) và assert chính xác status code + business payload.

---

## 6. Kỹ thuật **2-Pass Adversarial Review** ("Lượt 1 sinh Matrix, Lượt 2 săn phản ví dụ xanh giả")

Khi cùng một luồng suy luận vừa thiết kế test vừa tự khen "đủ rồi", LLM mắc chứng **Confirmation Bias** giống hệt con người. Kỹ thuật **2-Pass Adversarial Review** tách hẳn 2 lượt với hai mục tiêu đối nghịch nhau:

```mermaid
flowchart LR
    Spec["PRD + OpenAPI Spec"] --> P1["Pass 1: Test Designer"]
    P1 --> M1["Draft Test Matrix & Automated Specs"]
    M1 --> P2["Pass 2: Adversarial Critic (Fresh Context / Role)"]
    Spec --> P2
    P2 --> F["Danh sách Lỗ hổng & Counterexamples"]
    F --> H["QA Engineer duyệt & khóa Final Suite"]
```

### Câu hỏi săn lỗi bắt buộc ở Pass 2 (Adversarial Critic)

1. **False-Green Hunt:** Nếu backend bị bug tính sai công thức (ví dụ trừ nhầm 20% vào phí ship), có test case nào trong Pass 1 **vẫn PASS** không?
2. **Missing Negative / Abuse Path:** Đã kiểm tra voucher hết hạn đúng 1 giây, mã viết thường/khoảng trắng (`" save20 "`), tài khoản khác dùng trộm đơn hàng chưa?
3. **Hidden Side-Effect:** Test chỉ kiểm tra HTTP `200` mà quên kiểm tra trạng thái database hoặc event bắn sang `Wallet ABC` không?
4. **Bloat Check:** Có test case nào trùng lớp tương đương nên gộp lại để giảm thời gian chạy CI không?

### Prompt thực chiến song song trên 3 công cụ

#### OpenAI Codex
```bash
# Pass 1: Sinh Shift-Left Review + Test Matrix
codex exec --model standard "Đọc docs/prd-voucher-v2.md và api/checkout-openapi.yaml.
Áp dụng C-T-R: phân loại CONFIRMED/INFERRED/OPEN QUESTIONS, sau đó xuất Risk-Based Test Matrix (EP/BVA/DT/ST) vào tmp/voucher-matrix-v1.md."

# Pass 2: Mở phiên mới hoàn toàn sạch để phản biện (Adversarial Critic)
codex exec --model high-reasoning "Đóng vai Staff QA Reviewer phản biện.
Đọc docs/prd-voucher-v2.md và tmp/voucher-matrix-v1.md.
KHÔNG viết lại toàn bộ bảng. Chỉ liệt kê:
1) Ít nhất 3 phản ví dụ mà bug thật xảy ra nhưng bộ test v1 vẫn xanh giả.
2) Các test case trùng lớp tương đương cần xóa.
3) Các assertion còn yếu cần bổ sung DB/API oracle."
```

#### Claude Code
```text
# Pass 1 (trong phiên thiết kế)
@docs/prd-voucher-v2.md @api/checkout-openapi.yaml
Thực hiện Shift-Left Review theo 3 nhãn CONFIRMED / INFERRED / OPEN QUESTIONS.
Sau đó thiết kế tối đa 15 test case chuẩn ISTQB (EP, BVA, DT, ST) lưu tại docs/qa/voucher-matrix-v1.md.

# Pass 2 (chạy /clear hoặc gọi subagent phản biện độc lập)
Hãy khởi chạy một subagent độc lập đóng vai Adversarial QA Critic đọc docs/qa/voucher-matrix-v1.md
so với docs/prd-voucher-v2.md. Mục tiêu duy nhất: săn lỗ hổng false-green, thiếu race condition,
và test case trùng lặp.
```

#### Google Antigravity
```text
# Pass 1 (Artifact: voucher-test-plan.md)
Phân tích PRD voucher và tạo Artifact `voucher-test-plan.md` gồm:
1. Triage CONFIRMED / INFERRED / OPEN QUESTIONS
2. Risk Matrix (Likelihood x Impact)
3. Manual Test Matrix + đề xuất phân tầng API vs UI E2E

# Pass 2 (Invoke subagent Critic)
Chạy subagent `qa-critic` đọc Artifact `voucher-test-plan.md` và đối chiếu ngược với OpenAPI spec.
Yêu cầu liệt kê counterexamples có thể lọt qua bộ test hiện tại và đề xuất bản vá tối giản cho từng assertion yếu.
```

---

## 7. Anti-Patterns cần tránh ở giai đoạn Shift-Left & Test Design

| Anti-Pattern | Hậu quả thực tế | Cách khắc phục ngay |
| --- | --- | --- |
| *"Viết cho tôi 100 test case"* | 70% trùng lặp, không ai đọc nổi, tốn công maintain | Giới hạn theo Risk Score & kỹ thuật EP/BVA/DT/ST |
| Không tách `INFERRED` vs `CONFIRMED` | AI bịa quy tắc nghiệp vụ, QA log bug sai hoặc bỏ sót bug thật | Ép AI gắn nhãn 3 tầng và trích dẫn mục PRD |
| Chuyển 100% Manual TC sang UI E2E | Bộ test chạy 45 phút, flake liên tục trên CI | Lọc theo Testing Pyramid: đẩy BVA/DT xuống API test |
| Nhờ chính prompt tạo test tự chấm điểm | AI luôn tự nhận bộ test của mình "toàn diện 10/10" | Bắt buộc chạy Pass 2 độc lập săn phản ví dụ xanh giả |

---

| Điều hướng | Liên kết |
| --- | --- |
| **← Chương trước** | [Playbook Hub (README)](./README.md) |
| **Chương tiếp theo** | [02 — MCP Connectors & Tooling →](./02-mcp-connectors-and-tooling.md) |
