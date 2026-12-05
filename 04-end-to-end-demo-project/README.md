# Pillar 04 — End-to-End AI-in-QA Runnable Demo Project (`MiniShop`)

> [!NOTE]
> Đây là **dự án demo chạy thực 100%** minh họa toàn bộ vòng đời ứng dụng AI trong kiểm thử phần mềm — từ **Ticket Intake (`01`) -> Shift-Left (`02`) -> Test Plan & 18 Manual Cases (`03`) -> Coverage Strategy (`04`) -> Adversarial PR Review (`05`) -> Honest Test Report (`06`) -> Knowledge Debrief (`07`)** — gắn liền với một ứng dụng thật và **4 bộ Automated Test Suites (17 tests)** chạy trong `< 1 giây` mà **không cần bất kỳ thư viện npm bên ngoài nào**!

## 1. Domain & Technical Stack

- **Simulated Domain**: **`MiniShop Order, Tiered Coupon & AI Support Guardrail Engine`** (tích hợp cổng thanh toán mô phỏng `Wallet ABC` và trợ lý `MiniShop SupportBot` — 100% dữ liệu giả lập, không chứa thông tin nội bộ hay bí mật).
- **Runtime**: **Zero-dependency Node.js standard library** (`Node.js >= 24.0.0`):
  - `node:http` — REST API + Checkout HTML UI + Read-Only QA Oracle endpoint
  - `node:sqlite` (`DatabaseSync`) — SQLite thật với đầy đủ `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK` constraints và `BEGIN IMMEDIATE` atomic transactions
  - `node:crypto` — SHA-256 canonical idempotency hashing & timing-safe HMAC-SHA256 webhook verification
  - `node:test` & `node:assert/strict` — Bộ chạy kiểm thử tự động tích hợp sẵn

## 2. End-to-End 7-Stage AI-in-QA Pipeline

```mermaid
flowchart TD
    WM["Workspace Memory (CONTEXT + RULES + KNOWLEDGE)"] --> S1["01. Ticket Intake (MS-204)"]
    S1 --> S2["02. Shift-Left Refinement (A1-A6 + 4 Open Questions)"]
    S2 --> S3["03. Risk-Based Test Plan & 18 Manual Cases + RTM"]
    S3 --> S4["04. Coverage & Diff-Aware Regression Plan"]
    S4 --> CODE["Runnable App (app/*.mjs) + 4 Automated Test Suites (17 Tests)"]
    CODE --> S5["05. Adversarial PR Review (3 Bugs Caught incl. Phantom Test)"]
    S5 --> S6["06. Independent Verifier & Honest Test Report (6/6 Verified)"]
    S6 --> S7["07. Knowledge Debrief (HISTORY + KB-005..007 + Skills)"]
    S7 -.->|"Closed-Loop Learning"| WM
```

## 3. Quickstart — Chạy ứng dụng & toàn bộ 17 Automated Tests

Yêu cầu: **Node.js `>= 24.0.0`** (`node -v`). Không cần chạy `npm install`!

```bash
cd 04-end-to-end-demo-project

# 1. Chạy toàn bộ 4 automated test suites (API, DB Oracle, UI Contract, CT-AI Guardrail)
npm test

# 2. Hoặc chạy riêng từng tầng kiểm thử
npm run test:api
npm run test:db
npm run test:ui
npm run test:ai

# 3. Khởi chạy server demo cục bộ tại http://localhost:3000
npm start
```

> [!TIP]
> Mọi test suite đều tự khởi tạo SQLite `:memory:` riêng và HTTP server trên ephemeral port `0`, đảm bảo **100% test isolation** và tốc độ thực thi thực tế dưới `200ms` cả trên máy cá nhân lẫn GitHub Actions.

## 4. Repository Structure & Artifact Map

### A. Runnable Application (`app/`)

| File | Responsibility | Key Highlights |
| :--- | :--- | :--- |
| [`package.json`](./package.json) | ESM config & test scripts | Zero external dependencies, `npm test` chạy ngay |
| [`app/db.mjs`](./app/db.mjs) | SQLite schema, deterministic seed & Read-Only QA Oracles | 6 bảng với strict `CHECK`/`FK`/`UNIQUE`; `reconcileInventory(db)` |
| [`app/order-service.mjs`](./app/order-service.mjs) | Transactional domain logic & CT-AI Guardrail module | `createOrder` (`BEGIN IMMEDIATE`), `handlePaymentWebhook` (HMAC + replay), `evaluateSupportRecommendation` + `computeConfusionMetrics` |
| [`app/server.mjs`](./app/server.mjs) | Ephemeral-friendly HTTP server factory (`createAppServer`) | `GET /`, `/api/products`, `/api/orders`, `/api/webhooks/wallet-abc`, `/api/ai/support-assist`, `/qa/oracle/summary` |

### B. 4 Automated Test Suites (`tests/` — 17 Tests Total)

| Test Suite | Tests | What It Proves |
| :--- | :---: | :--- |
| [`tests/api-orders-and-coupons.test.mjs`](./tests/api-orders-and-coupons.test.mjs) | 6 | Happy path + Read-Only Oracle (`403`/`405`), AuthN `401` / cross-buyer `403`, Coupon 3-Value BVA (`49999`/`50000`/`50001` & cap), Idempotency (`200`/`409`), Concurrent Checkout Race (0 oversell), Wallet ABC HMAC Webhook (bad sig, stale `>300s`, dedup, invalid `PAID->CANCELLED`) |
| [`tests/db-integrity-and-oracle.test.mjs`](./tests/db-integrity-and-oracle.test.mjs) | 4 | SQLite DDL `CHECK`/`FK`/`UNIQUE` enforcement, mid-transaction rollback (0 partial stock deduction, 0 orphan ledger), positive & negative SQL inventory reconciliation (`drift` detection), idempotency zero-duplicate DB proof |
| [`tests/checkout-ui-contract.test.mjs`](./tests/checkout-ui-contract.test.mjs) | 3 | Semantic HTML & 13 `data-testid` contract hooks, reflected XSS neutralization (`?notice=`) + zero `.innerHTML`, API-to-UI stock sync |
| [`tests/ai-output-guardrail.test.mjs`](./tests/ai-output-guardrail.test.mjs) | 4 | **CT-AI v2.0**: 6 Prompt-Injection Red-Team attacks (0 leak), Metamorphic invariance (casing/whitespace/monotonicity), HTTP policy caps (`STANDARD <= 10%`, `VIP <= 15%`, `>14 days` escalation), 12-case Confusion Matrix quality gate (`Recall >= 0.85`, `Precision >= 0.80`, `FN === 0`) |

### C. Complete 7-Stage AI QA Artifact Trail (`ai-workflow/`)

| Stage / Artifact | File | Summary |
| :--- | :--- | :--- |
| **Workspace Context** | [`ai-workflow/workspace/CONTEXT.md`](./ai-workflow/workspace/CONTEXT.md) | Kiến trúc hệ thống, endpoints, data invariants của `MiniShop` |
| **Workspace Rules** | [`ai-workflow/workspace/RULES.md`](./ai-workflow/workspace/RULES.md) | 10 quy tắc cứng (`R-01`–`R-10`): chống Phantom Test, 3-Value BVA, Read-Only Oracle, Human Sign-Off |
| **Living Knowledge** | [`ai-workflow/workspace/KNOWLEDGE.md`](./ai-workflow/workspace/KNOWLEDGE.md) | Tri thức vận hành có hạn sử dụng (`KB-001`–`KB-004`) và `HISTORY` log |
| **MCP Example Config** | [`ai-workflow/mcp-config.example.json`](./ai-workflow/mcp-config.example.json) | Cấu hình MCP tối thiểu quyền hạn (least-privilege, read-only SQLite/GitHub, zero secrets) |
| **Stage 01 — Intake** | [`ai-workflow/01-ticket-intake.md`](./ai-workflow/01-ticket-intake.md) | Ticket `MS-204`, 6 Acceptance Criteria (`AC1`–`AC6`), và Scope Lock |
| **Stage 02 — Shift-Left** | [`ai-workflow/02-shift-left-refinement.md`](./ai-workflow/02-shift-left-refinement.md) | Phân loại `CONFIRMED` (`A1`–`A6`), `INFERRED`, và 4 `OPEN QUESTIONS` giải quyết sớm với PO |
| **Stage 03 — Test Plan** | [`ai-workflow/03-test-plan-and-manual-cases.md`](./ai-workflow/03-test-plan-and-manual-cases.md) | Risk Matrix, State Machine, Decision Table, 18 Manual Test Cases & RTM hai chiều |
| **Stage 04 — Coverage** | [`ai-workflow/04-coverage-and-regression-plan.md`](./ai-workflow/04-coverage-and-regression-plan.md) | Reuse/Extend/New Matrix & Diff-Aware Regression Map |
| **Stage 05 — PR Review** | [`ai-workflow/05-pr-review-sample.md`](./ai-workflow/05-pr-review-sample.md) | PR diff mẫu với 3 bug tinh vi (off-by-one, stock race, phantom test) + Adversarial QA Review report |
| **Stage 06 — Final Report** | [`ai-workflow/06-final-test-report.md`](./ai-workflow/06-final-test-report.md) | Independent Verifier table, `D/N = A/N = V/N = VA/A = 6/6`, Residual Risks & Human Sign-Off |
| **Stage 07 — Debrief** | [`ai-workflow/07-knowledge-debrief.md`](./ai-workflow/07-knowledge-debrief.md) | `HISTORY` entry, 3 đề xuất `KNOWLEDGE.md` (`KB-005`–`KB-007`), 1 `RULES.md` candidate & 2 Skills |

## 5. Key Takeaways for QA Engineers

1. **AI không thay thế tư duy kiểm thử — AI khuếch đại kỷ luật QA**: Khi được trang bị `CONTEXT.md`, `RULES.md`, `KNOWLEDGE.md`, và Independent Oracles, AI phát hiện chính xác lỗi biên (`<=` vs `<`), race condition và cả các Phantom Test.
2. **Đừng tin HTTP `200`/`201` đơn độc**: Luôn đối soát bằng Independent DB Oracle (`reconcileInventory(db)`, `getLedgerEntries`) để chắc chắn dữ liệu thật không bị âm, trùng hoặc trôi lệch.
3. **Kiểm thử AI cần kỹ thuật CT-AI chuyên biệt**: Kết hợp Red Teaming, Metamorphic Testing, Deterministic Guardrails và Confusion Matrix Quality Gates biến an toàn AI thành tiêu chí đo lường được trên CI.
