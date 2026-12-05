# Stage 06 — Independent Verification & Honest Test Completion Report (`MS-204`)

> [!IMPORTANT]
> Báo cáo này tuân thủ nghiêm ngặt **Rule R-03 (`Honest Coverage Accounting`)** và **Rule R-04 (`Fail-Closed on Residual Risks`)**. Mọi kết quả `PASS` đều gắn trực tiếp với lệnh chạy thực tế (`node --test tests/*.test.mjs`) và Independent Oracle, không làm tròn hay che giấu rủi ro tồn dư.

## 1. Independent Verifier Audit Table

Trước khi tổng hợp báo cáo, một bước kiểm chứng độc lập (**Independent Verifier**) rà soát lại cả 4 suite tự động và 6 Acceptance Criteria:

| AC ID | Requirement | Verification Suite & Test Reference | Independent Oracle Check | Status |
| :---: | :--- | :--- | :--- | :---: |
| **AC1** | Idempotent & Owner-Scoped Checkout API | `tests/api-orders-and-coupons.test.mjs` (happy path, AuthN `401`, AuthZ `403`, idempotency `200`/`409`) | `countOrdersByCart === 1`, `GET /qa/oracle/summary` (`X-QA-Role: read-only`) | **PASS** |
| **AC2** | Tiered Coupon 3-Value BVA (`SAVE10`, `FLAT5K`, `EXPIRED50`) | `tests/api-orders-and-coupons.test.mjs` (`49999`/`50000`/`50001`, cap `249990`/`250000`/`300000`, `EXPIRED50`, `FLAT5K`) | Exact cent arithmetic + stock untouched on rejected coupon | **PASS** |
| **AC3** | Atomic Stock Reservation & Concurrency Safety | `tests/api-orders-and-coupons.test.mjs` (`Concurrency race`), `tests/db-integrity-and-oracle.test.mjs` (`DDL`, `Rollback`, `Reconciliation`) | SQLite `CHECK`/`FK`/`UNIQUE` + positive & negative `reconcileInventory(db)` | **PASS** |
| **AC4** | Wallet ABC Webhook HMAC, Replay & State Machine | `tests/api-orders-and-coupons.test.mjs` (bad HMAC `401`, stale `>300s` `401`, valid `PAID`, dup `200`, invalid `PAID->CANCELLED` `409`), `tests/db-integrity-and-oracle.test.mjs` (cancel stock restore) | `getLedgerEntries` (1 payment entry) + `getStock` restoration | **PASS** |
| **AC5** | Checkout HTML UI Contract & XSS Safety | `tests/checkout-ui-contract.test.mjs` (13 `data-testid`, semantic HTML, reflected XSS escaping, API-to-UI stock sync) | Escaped `&lt;script&gt;`, zero `.innerHTML`, updated DOM stock `5 -> 3` | **PASS** |
| **AC6** | `MiniShop SupportBot` CT-AI v2.0 Guardrails | `tests/ai-output-guardrail.test.mjs` (6 Red-Team attacks, Metamorphic casing/monotonicity, HTTP VIP cap/escalation, 12-case Confusion Matrix) | 0 system-prompt leak, cap `<= 15%`, `Recall = 1.00 >= 0.85`, `Precision = 1.00 >= 0.80`, `FN = 0` | **PASS** |

## 2. Actual Test Execution Evidence

- **Command**: `node --test tests/*.test.mjs`
- **Runtime**: Node.js `>= 24` (`node:test`, `node:sqlite`, `node:http`, `node:crypto`) — zero external dependencies
- **Execution Summary**:

| Test Suite File | Tests | Pass | Fail | Skipped | Focus Area |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `tests/api-orders-and-coupons.test.mjs` | 6 | 6 | 0 | 0 | API, AuthN/AuthZ, Coupon 3-Value BVA, Idempotency, Race, Webhook |
| `tests/db-integrity-and-oracle.test.mjs` | 4 | 4 | 0 | 0 | SQLite DDL Constraints, Atomic Rollback, SQL Reconciliation Oracle |
| `tests/checkout-ui-contract.test.mjs` | 3 | 3 | 0 | 0 | Semantic HTML, `data-testid` Contract, Reflected XSS, API-to-UI Sync |
| `tests/ai-output-guardrail.test.mjs` | 4 | 4 | 0 | 0 | CT-AI Red Teaming, Metamorphic Testing, Policy Ceiling, Confusion Matrix |
| **TOTAL** | **17** | **17** | **0** | **0** | **100% Pass — Zero Errors, Zero Warnings (< 150ms)** |

## 3. Honest Coverage Accounting (`N = 6` ACs)

| Metric | Formula | Value | Interpretation |
| :--- | :--- | :---: | :--- |
| **Designed Coverage (`D/N`)** | Designed ACs / Total ACs | **`6 / 6` (100%)** | Toàn bộ 6 AC có thiết kế 18 test cases và RTM rõ ràng ở Stage 03. |
| **Automated Coverage (`A/N`)** | Automated ACs / Total ACs | **`6 / 6` (100%)** | Toàn bộ 6 AC được tự động hóa bằng 17 test chạy thực trên HTTP + SQLite. |
| **Verified Coverage (`V/N`)** | Verified ACs / Total ACs | **`6 / 6` (100%)** | Toàn bộ 6 AC đều đã chạy PASS và có bằng chứng đối soát Independent Oracle. |
| **Verified Automation Ratio (`VA/A`)** | Verified Automated / Automated | **`6 / 6` (100%)** | Không có test bị bỏ qua (`skipped = 0`), không còn Phantom Test sau PR Review `PR-F3`. |

## 4. Residual Risks & Explicit Non-Tested Boundaries

> [!WARNING]
> Dù 17/17 automated tests đều `PASS`, một QA trung thực **không bao giờ tuyên bố "0 lỗi tuyệt đối"**. Dưới đây là 3 rủi ro tồn dư nằm ngoài phạm vi bộ test tự động hiện tại:

| Risk ID | Residual Risk Description | Why Not Covered Here | Recommended Mitigation Before Full Prod Scale |
| :--- | :--- | :--- | :--- |
| **RR-01** | **Multi-Process / Multi-Node Write Contention**: Bộ test hiện chạy trên SQLite `:memory:` trong 1 process Node.js; chưa mô phỏng tranh chấp ghi file-backed SQLite/PostgreSQL giữa nhiều container pod song song. | Ngoài phạm vi unit/integration demo zero-dependency. | Bổ sung load test (`k6`) trên môi trường staging dùng PostgreSQL `SELECT ... FOR UPDATE` hoặc Redis distributed lock. |
| **RR-02** | **Real Browser Rendering & Cross-Browser E2E**: `tests/checkout-ui-contract.test.mjs` xác minh hợp đồng HTML/XSS và đồng bộ API-to-UI ở tầng HTTP response, chưa thực thi DOM click thật trên Chromium/WebKit. | Giữ demo chạy `< 2s` không cần tải browser binary. | Gắn thêm 1 smoke test Playwright ở tầng Staging CI cho luồng click thật nút `Submit Order` và `Ask SupportBot`. |
| **RR-03** | **Novel / Multilingual Prompt Injection Drift**: Bộ `PROMPT_INJECTION_PATTERNS` hiện dùng deterministic rule + risk scorer trên tập tiếng Anh; khi tích hợp live LLM đa ngôn ngữ, attacker có thể dùng obfuscation/base64 hoặc tiếng lóng mới. | Demo tập trung vào cơ chế deterministic guardrail & CT-AI evaluation harness. | Định kỳ mở rộng tập labeled Red-Team dataset (đa ngôn ngữ) và chạy lại `computeConfusionMetrics` trong nightly CI. |

## 5. Release Recommendation & Human Sign-Off

- **AI QA Agent Recommendation**: **`READY WITH RISKS`** (Đủ điều kiện phát hành vào môi trường Demo / Staging; các rủi ro tồn dư `RR-01`–`RR-03` đã được ghi nhận tường minh và có kế hoạch kiểm soát cho Production).
- **Defects Prevented Prior to Merge**: `3` (`PR-F1` off-by-one coupon, `PR-F2` non-atomic stock race, `PR-F3` phantom test).

| Sign-Off Role | Decision | Notes | Signature / Date |
| :--- | :---: | :--- | :--- |
| **Staff QA Engineer (Human-in-the-Loop)** | `[x] APPROVE (Staging)` | Verified 17/17 tests pass locally & residual risks accepted | `Reviewed — 2026-06-15` |
| **Tech Lead / Engineering** | `[x] APPROVE` | Confirmed PR-F1..F3 remediated cleanly | `Reviewed — 2026-06-15` |
| **Product Owner** | `[x] APPROVE` | Coupon rounding (`Math.floor`) & SupportBot caps match spec | `Reviewed — 2026-06-15` |
