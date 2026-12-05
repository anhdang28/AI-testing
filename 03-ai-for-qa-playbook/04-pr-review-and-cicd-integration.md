# 04 — PR Review dưới góc nhìn QA & Tích hợp CI/CD thông minh

> **Mục tiêu chương này:** Trang bị cho QA năng lực review Pull Request của Dev một cách sắc bén bằng AI (không soi lỗi chính tả vặt mà săn Blast Radius, Edge Case, Race Condition và Phantom Test), đồng thời tích hợp AI vào đường ống GitHub Actions CI/CD để phân loại lỗi tự động, kiểm soát rủi ro Self-Healing Locators và bảo vệ tuyệt đối PII/Secrets trong log.

---

## 1. QA Review PR của Dev khác gì so với Dev Review PR?

Dev thường review PR theo hướng: *"Code có clean không? Đặt tên biến hợp chuẩn không? Có áp dụng design pattern đẹp không?"*.
QA review PR với lăng kính hoàn toàn khác — **lăng kính phá vỡ & bảo vệ người dùng cuối**:

| Góc nhìn | Dev PR Review | QA PR Review (AI-Assisted) |
| --- | --- | --- |
| **Bước đầu tiên** | Mở từng file diff đọc từ trên xuống dưới | **Edge-Case Scouting TRƯỚC khi đọc code:** Đọc tiêu đề PR + Ticket AC, liệt kê 5 cách làm tính năng này sập, rồi mới mở diff xem Dev có xử lý không! |
| **Blast Radius** | Xem hàm vừa sửa chạy đúng không | Truy ngược tất cả caller, cron job, webhook, mobile app cũ đang gọi cùng API/bảng DB này |
| **Trust Boundaries** | Tin dữ liệu đầu vào đã qua UI validate | Kiểm tra mọi dữ liệu vượt ranh giới tin cậy (request body, header, query param, webhook từ `Wallet ABC`) đều được validate server-side |
| **Concurrency & State** | Kiểm tra luồng đơn tuyến (single request) | Săn race condition (double-click, retry webhook, hết tồn kho đúng lúc thanh toán) |
| **Backward Compatibility** | Kiểm tra phiên bản frontend mới nhất | Kiểm tra mobile app bản cũ / client chưa nâng cấp có bị crash khi API đổi tên field hoặc bỏ giá trị enum không |
| **Chất lượng bài Test đi kèm** | Thấy CI xanh + có file `.test.ts` là duyệt | **Phantom / False-Green Test Detection:** Kiểm tra bài test có thực sự fail nếu code bị lỗi không |

---

## 2. Phát hiện **Phantom / False-Green Tests** & **AI-Written Code Smells**

Trong kỷ nguyên Dev dùng AI viết cả production code lẫn unit test, tỷ lệ xuất hiện **"test xanh giả" (Phantom Tests)** tăng vọt. AI có xu hướng viết test để *khớp với code hiện tại* thay vì *khớp với yêu cầu nghiệp vụ*.

### 2.1 Năm dấu hiệu Phantom / False-Green Test mà QA phải cho AI quét trên mỗi PR

| Dấu hiệu | Ví dụ đoạn test nguy hiểm trong PR | Vì sao cực kỳ nguy hiểm |
| --- | --- | --- |
| **1. Mock đè chính hàm đang test** | `jest.spyOn(voucherService, 'calculateDiscount').mockReturnValue(40000)` | Test chỉ đang kiểm tra chính mock của nó; xóa sạch logic thật bên trong test vẫn PASS |
| **2. Tautological Assertion** | `expect(res.total).toBe(res.subtotal - res.discount)` (dùng ngay field trong response tự trừ nhau) | Nếu backend trả `discount = 0` và `total = subtotal`, phép trừ vẫn khớp dù đáng ra phải giảm 40.000đ |
| **3. Nuốt lỗi (Swallowed Exception)** | `try { await checkout(); } catch (e) { console.log(e); }` (không có `expect.fail()` hoặc `rejects.toThrow()`) | Nếu `checkout()` không ném lỗi (hoặc ném sai loại lỗi), test vẫn kết thúc màu xanh |
| **4. Assertion quá lỏng** | `expect(res.status).toBeDefined()` hoặc `expect(items.length).toBeGreaterThanOrEqual(0)` | Mọi mảng (kể cả mảng rỗng do bug query) đều có `length >= 0` |
| **5. Thiếu Negative Path** | Chỉ có 1 test Happy Path cho tính năng phân quyền hoặc trừ tiền | Lỗ hổng IDOR / trừ tiền âm lọt thẳng lên Production |

### 2.2 Lăng kính **AI-Written Code Smell** khi review code Dev

Hãy dạy AI Reviewer của QA tìm 4 "mùi" đặc trưng của code do AI sinh ra mà chưa được kiểm chứng kỹ:
- **Plausible-Looking Default:** Fallback âm thầm kiểu `const discount = voucher?.amount ?? 0` che giấu lỗi DB timeout thành "không giảm giá" thay vì báo lỗi cho người dùng.
- **Hallucinated Edge Handling:** Comment rất hay (`// handle idempotency safely`) nhưng bên dưới chỉ check `if (cache.has(key))` trong RAM local (mất tác dụng hoàn toàn khi chạy 2 pod server!).
- **Missing Timezone / Rounding Discipline:** Dùng `new Date()` theo giờ server thay vì UTC chuẩn khi so sánh hạn voucher, hoặc cộng trừ tiền tệ bằng kiểu `float` gây sai lệch `0.00000001`.
- **Silent Broad Catch:** `catch (err) { return null; }` làm nuốt luôn lỗi constraint database.

---

## 3. Lệnh & Prompt QA PR Review song song trên 3 công cụ

### OpenAI Codex (Dùng `codex review` hoặc `codex exec`)
```bash
# Cách 1: Review trực tiếp PR diff so với nhánh main bằng chế độ high-reasoning
codex review --base main "Đóng vai Staff QA Reviewer (KHÔNG review style/formatting).
Thực hiện đúng 4 bước:
1. Edge-Case Scouting trước: dựa trên commit/PR intent, liệt kê 5 rủi ro nghiệp vụ/concurrency/IDOR.
2. Kiểm tra diff xem các rủi ro trên có được xử lý và có chạm Blast Radius ngoài ý muốn không.
3. Quét toàn bộ file *.test.* / *.spec.* trong diff để bắt Phantom / False-Green Tests (mock quá đà, tautology, assertion lỏng).
4. Phân loại phát hiện theo [BLOCKER], [HIGH_RISK], [QUESTION_FOR_DEV] kèm file:line cụ thể."
```

### Claude Code
```text
Hãy chạy QA-Perspective PR Review cho diff giữa `origin/main` và `HEAD` (chạy `git diff origin/main...HEAD`):
- Bước 1: Đọc ticket AC (hoặc mô tả PR) và liệt kê trước 5 kịch bản dễ vỡ (race condition, boundary, backward compatibility, trust boundary).
- Bước 2: Đối chiếu từng dòng diff với 5 kịch bản đó + săn AI-written code smells (in-memory lock, silent catch, float currency).
- Bước 3: Audit toàn bộ test mới thêm trong PR để tìm Phantom / False-Green tests.
- Xuất bảng tổng hợp ngắn gọn sẵn sàng copy vào PR Review comment (chỉ giữ phát hiện có bằng chứng file:line, không nhận xét chung chung).
```

### Google Antigravity
```text
Tạo Artifact `pr-qa-review.md` cho nhánh hiện tại so với `main`:
1. Phân tích Blast Radius (các endpoint, bảng DB, và consumer bị ảnh hưởng).
2. Kiểm tra Trust Boundaries, Concurrency và Backward Compatibility.
3. Đánh giá độ tin cậy của bộ test đính kèm PR (chỉ rõ các test có nguy cơ xanh giả).
4. Đề xuất tối đa 3 test case bắt buộc Dev hoặc QA cần bổ sung trước khi Merge.
```

---

## 4. Tích hợp CI/CD & Quality Gates thông minh (GitHub Actions)

Đừng nhồi AI vào mọi bước CI một cách tốn kém. Kiến trúc CI/CD chuẩn QA tách rõ **tầng chạy deterministic** (nhanh, rẻ, lặp lại 100%) và **tầng AI phân tích khi có biến cố** (chỉ kích hoạt khi PR mở hoặc khi test FAIL):

```mermaid
flowchart LR
    PR["Pull Request Opened"] --> Gate1["PR Gate: Lint + Unit + Diff-Aware API Smoke (< 5m)"]
    PR --> QARev["Optional AI QA PR Risk Summary (Read-Only Comment)"]
    Gate1 -->|"PASS"| Merge["Merge to main"]
    Gate1 -->|"FAIL"| Redact["PII / Secret Redaction Filter"]
    Redact --> Triage["AI Failure Triage (JUnit + Trace + git diff)"]
    Triage --> Report["PR Comment: Product Bug vs Flake vs Env"]

    Merge --> Nightly["Nightly / Pre-Release: Strategy E Full Regression"]
    Nightly -->|"FAIL"| Redact
```

### 4.1 Mẫu GitHub Actions Workflow cho AI Failure Triage (An toàn & Tiết kiệm Token)

```yaml
# .github/workflows/qa-ai-triage.yml
name: QA Gate & AI Failure Triage

on:
  pull_request:
    branches: [main]

permissions:
  contents: read
  pull-requests: write

jobs:
  e2e-and-api-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: "22"

      - name: Install dependencies & run targeted Playwright tests
        run: |
          npm ci
          npx playwright test --reporter=junit,json
        env:
          PLAYWRIGHT_JUNIT_OUTPUT_NAME: test-results/junit.xml
          PLAYWRIGHT_JSON_OUTPUT_NAME: test-results/results.json

      - name: Redact secrets & PII before AI Triage (runs only on failure)
        if: failure()
        run: |
          node scripts/redact-ci-logs.mjs \
            --junit test-results/junit.xml \
            --out test-results/sanitized-failures.json
          git diff origin/main...HEAD --stat > test-results/diff-stat.txt

      - name: AI Failure Triage (Classify Product Bug vs Flake vs Env)
        if: failure()
        env:
          AI_API_KEY: ${{ secrets.QA_TRIAGE_API_KEY }}
        run: |
          node scripts/ai-triage.mjs \
            --failures test-results/sanitized-failures.json \
            --diff test-results/diff-stat.txt \
            --out test-results/triage-summary.md

      - name: Post Read-Only Triage Summary to PR
        if: failure()
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const body = fs.readFileSync('test-results/triage-summary.md', 'utf8');
            await github.rest.issues.createComment({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number,
              body
            });
```

### 4.2 Bốn nhãn phân loại chuẩn của AI Failure Triage

| Nhãn Triage | Tín hiệu nhận diện từ JUnit + Trace + `git diff` | Hành động tự động khuyến nghị |
| --- | --- | --- |
| **`PRODUCT_BUG`** | Assertion nghiệp vụ fail (ví dụ sai số tiền giảm giá), nằm trực tiếp trong file/endpoint vừa thay đổi ở `git diff`, tái hiện 100% | Chặn Merge; tag Dev + QA kèm payload tái hiện tối giản |
| **`FLAKY_TEST`** | Lỗi timeout locator hoặc pass ở lần retry, không liên quan `git diff`, từng xuất hiện trong lịch sử flake 14 ngày qua | Ghi nhận vào Flake Dashboard; KHÔNG ẩn đi như xanh sạch |
| **`ENV_OR_INFRA`** | `502 Bad Gateway`, `ECONNREFUSED`, Staging DB đang restart, hoặc mock `Wallet ABC` hết quota | Thông báo kênh `#qa-infra`, kích hoạt retry hạ tầng sau khi môi trường ổn định |
| **`SPEC_OUTDATED`** | UI đổi nhãn nút hoặc API đổi response field có chủ đích trong PR + được ghi rõ trong ticket AC | Nhắc cập nhật test spec trong cùng PR trước khi merge |

---

## 5. Rủi ro **Self-Healing Locators** & Hàng rào bắt buộc

Nhiều công cụ AI quảng cáo tính năng *"Self-Healing Automation: UI đổi nút nào AI tự tìm nút khác để test luôn xanh!"*. Với QA giàu kinh nghiệm, **blind auto-healing là con dao hai lưỡi cực kỳ nguy hiểm**.

> [!CAUTION]
> **Vì sao Blind Self-Healing có thể giấu kín bug nghiêm trọng lên Production?**
> Giả sử nút **"Thanh toán bằng Wallet ABC"** bị biến mất do bug phân quyền hoặc lỗi deploy. Một bộ self-healing mù quáng thấy không có nút `wallet-abc-pay` liền tự động "chữa lành" bằng cách bấm sang nút gần giống nhất là **"Thanh toán khi nhận hàng (COD)"**. Test kết thúc màu xanh lá, còn tính năng thanh toán ví điện tử chết trắng trên Production!

### Ranh giới Được phép vs Bị cấm khi dùng AI Healing cho Locator

| Mức độ | Hành vi | Chính sách QA |
| --- | --- | --- |
| **CẤM TUYỆT ĐỐI** | Tự động đổi locator trong lúc chạy CI và đánh dấu build **PASS** mà không cần con người duyệt | Rủi ro che giấu lỗi chức năng (False Green) cực cao |
| **CHO PHÉP CÓ KIỂM SOÁT (Suggest-Only Healing)** | Khi locator gãy, CI **vẫn đánh dấu FAIL** (hoặc `HEAL_REVIEW_REQUIRED`), AI chụp DOM diff và tự tạo **Draft PR đề xuất sửa locator** kèm ảnh chụp trước/sau để QA review và bấm Merge | Giữ được tốc độ bảo trì locator mà không bao giờ nuốt bug thật |
| **PHÒNG NGỪA GỐC** | Quy ước bắt buộc gắn `data-testid` ổn định hoặc chuẩn ARIA `role` + `name` ngay từ khâu PR Review | Giảm 80% nhu cầu healing ngay từ gốc |

---

## 6. Bảo vệ Bí mật & Dữ liệu cá nhân (Secret & PII Protection trong CI Logs)

Trước khi đẩy bất kỳ file log, HAR trace hay JUnit XML nào cho AI Triage phân tích, bước **Redaction Filter** phải chạy cục bộ ngay trên runner CI để xóa sạch:

- **Credentials & Tokens:** `Authorization: Bearer ...`, `Set-Cookie`, `X-API-Key`, chuỗi JWT (`eyJ...`), AWS/GCP keys, DB connection strings.
- **PII khách hàng:** Email thật, số điện thoại, số CCCD/CMND, địa chỉ nhà, số thẻ thanh toán (thay bằng placeholder cố định `[REDACTED_EMAIL]`, `[REDACTED_TOKEN]`).
- **Tách biệt dữ liệu Staging:** Dùng dữ liệu tổng hợp (synthetic fixtures như `qa-buyer-01@minishop.test`) thay vì clone dữ liệu khách hàng thật từ Production về Staging.

> [!IMPORTANT]
> Không dựa vào lời nhắc *"hãy đừng nhớ mật khẩu này"* trong prompt! Một khi chuỗi secret đã được gửi qua API của nhà cung cấp LLM bên ngoài, nó đã rời khỏi ranh giới hạ tầng của bạn. **Redaction phải luôn xảy ra TRƯỚC khi gọi AI.**

---

| Điều hướng | Liên kết |
| --- | --- |
| **← Chương trước** | [03 — API, DB & Diff-Aware Regression Testing](./03-api-db-and-regression-testing.md) |
| **Chương tiếp theo** | [05 — Workspace, `/compact` & Living Knowledge Base →](./05-workspace-compact-and-knowledge-base.md) |
