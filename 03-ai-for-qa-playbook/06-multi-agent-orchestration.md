# 06 — Điều phối hệ thống Multi-Agent hiệu quả cho QA (Multi-Agent Orchestration)

> **Mục tiêu chương này:** Hiểu rõ vì sao dùng một AI Agent duy nhất cho tác vụ QA lớn thường thất bại, làm chủ **5 mẫu kiến trúc Multi-Agent đã kiểm chứng** (tách quyền thẩm định, chạy song song read-only, khóa tài nguyên dùng chung, phân quyền 1-người-ghi), và triển khai thực tế song song trên **Claude Code**, **OpenAI Codex**, và **Google Antigravity**.

---

## 1. Tại sao Single-Agent QA thường thất bại ở bài toán lớn?

Với một ticket nhỏ (ví dụ viết 3 API test), 1 Agent duy nhất là nhanh và rẻ nhất. Nhưng khi kiểm thử cả một Release hoặc một tính năng phức tạp như *Checkout + Voucher + `Wallet ABC` Webhook*, dồn toàn bộ việc vào một Agent duy nhất sẽ vỡ vì **3 giới hạn vật lý**:

| Giới hạn của Single-Agent | Biểu hiện thực tế khi làm QA | Cách Multi-Agent khắc phục |
| --- | --- | --- |
| **1. Context Overload** | Agent vừa đọc PRD, vừa đọc 30 file diff, vừa đọc schema DB, vừa đọc log Playwright → cửa sổ ngữ cảnh ngập rác, quên mất ràng buộc ban đầu | Chia nhỏ ngữ cảnh: mỗi Worker chỉ nhận đúng lát cắt dữ liệu tối giản nó cần |
| **2. Confirmation Bias / Self-Review Blindness** | Chính Agent viết test case lại được hỏi *"bộ test này đủ chưa?"* → nó gần như luôn trả lời *"đủ rồi"* và bỏ sót điểm mù của chính mình | **Separation of Duties:** Tách cứng vai trò **Worker** (tạo/chạy) và **Independent Verifier** (phản biện trong context sạch) |
| **3. Tool-Permission Sprawl** | Một Agent cầm cùng lúc quyền ghi file code, chạy shell, đọc Jira, đọc DB và đọc email ngoài → rủi ro prompt injection cực cao | Nguyên tắc phân quyền tối thiểu theo từng subagent: PR Reviewer chỉ được đọc diff; DB Verifier chỉ cầm DB Read-Only; Writer mới được sửa file test |

---

## 2. Năm mẫu kiến trúc Multi-Agent chuẩn cho QA

### Pattern 1 — Chief – Worker – Independent Verifier (Tách bạch trách nhiệm tuyệt đối)

Đây là mẫu nền tảng quan trọng nhất trong AI QA. Nguyên tắc bất biến: **`SELF_REVIEW` ≠ `INDEPENDENT_VERIFIED`**. Worker không bao giờ được tự ký duyệt sản phẩm của mình.

```mermaid
sequenceDiagram
    participant Chief as "Chief QA Orchestrator"
    participant W as "Worker Agent (Test Designer / Scripter)"
    participant V as "Independent Verifier (Clean Context)"
    participant QA as "Human QA Lead"

    Chief->>W: "Giao phạm vi MS-412 + file ownership (tests/api/voucher.spec.ts)"
    W-->>Chief: "Hoàn thành code test + kết quả chạy cục bộ (Status: SELF_REVIEW)"
    Chief->>V: "Gửi PRD gốc + diff bài test (KHÔNG gửi chuỗi suy luận của Worker)"
    V->>V: "Chạy kiểm chứng độc lập & săn False-Green / Oracle yếu"
    alt Verifier phát hiện lỗ hổng
        V-->>Chief: "REJECT: Thiếu race condition & assertion discount yếu"
        Chief->>W: "Yêu cầu vá đúng 2 điểm Verifier chỉ ra"
    else Verifier xác nhận đạt chuẩn
        V-->>Chief: "PASS (Status: INDEPENDENT_VERIFIED + Evidence)"
        Chief->>QA: "Trình bản tóm tắt cuối cùng để Human phê duyệt"
    end
```

### Pattern 2 — Parallel Fan-Out / Gather (Chạy song song các lát cắt Read-Only)

Khi cần thẩm định gấp một Release Candidate của `MiniShop`, thay vì làm tuần tự 45 phút, Chief phân tán 3 Worker chạy đồng thời trên các lát cắt **chỉ đọc (Read-Only)**:
- **Worker A (API Spec Auditor):** Quét OpenAPI diff & hợp đồng payload.
- **Worker B (DB Migration Auditor):** Quét file SQL migration, FK/CHECK và câu truy vấn đối soát.
- **Worker C (QA PR Reviewer):** Quét code diff tìm race condition, IDOR và Phantom Tests.

Sau khi cả 3 xong, **Chief** gom 3 báo cáo ngắn gọn (mỗi báo cáo < 500 từ) thành một **Release Risk Brief** duy nhất.

```mermaid
flowchart TD
    Chief["Chief QA Orchestrator"] --> W1["Worker 1: API Contract Audit (RO)"]
    Chief --> W2["Worker 2: DB Migration & SQL Audit (RO)"]
    Chief --> W3["Worker 3: PR Edge-Case & Phantom Test Audit (RO)"]
    W1 --> Gather["Chief Gather & De-duplicate Risks"]
    W2 --> Gather
    W3 --> Gather
    Gather --> Verifier["Independent Verifier / Human QA Gate"]
```

### Pattern 3 — Adversarial Generator – Critic

Chính là hóa thân Multi-Agent của kỹ thuật **2-Pass Adversarial Review** (Chương 01):
- **Generator Agent:** Tối ưu hóa cho độ phủ yêu cầu (sinh Test Matrix, dữ liệu BVA/DT, automation code).
- **Critic Agent:** Được lập trình mục tiêu duy nhất là **phá vỡ công việc của Generator** (tìm phản ví dụ làm test xanh giả, chỉ ra test trùng lặp, phát hiện assumption chưa được `CONFIRMED`).

### Pattern 4 — Shared-State Locking & Snapshot/Restore

> [!WARNING]
> **Thảm họa phổ biến nhất khi chạy Parallel Agents:** Worker 1 chạy test tắt feature flag `VOUCHER_ACTIVE = false` trên Staging đúng lúc Worker 2 đang chạy Happy Path checkout trên cùng môi trường Staging → cả 2 đều fail hàng loạt và báo lỗi giả!

**Quy tắc khóa tài nguyên bắt buộc:**
1. **Phân vùng dữ liệu (Dedicated Test Accounts):** Mỗi Worker được cấp pool tài khoản riêng (`qa-worker-1@minishop.test`, `qa-worker-2@minishop.test`) để không dẫm chân lên giỏ hàng/quota voucher của nhau.
2. **Mutex / Shared-State Lock cho tài nguyên toàn cục:** Bất kỳ test nào động vào cấu hình toàn cục (feature flag, tỷ giá, bảng khuyến mãi chung, đồng hồ hệ thống) phải chạy **tuần tự (serial)** trong vùng khóa, kèm bước **Snapshot trước khi chạy → Restore ngay khi kết thúc (kể cả khi fail)**.

### Pattern 5 — Single-Writer File Ownership (Chống xung đột ghi đè file)

Khi nhiều Worker cùng sinh code trong một repository:
- **Mỗi file chỉ thuộc quyền ghi của DUY NHẤT 1 Worker tại một thời điểm** (ví dụ Worker A sở hữu `tests/api/voucher*.spec.ts`, Worker B sở hữu `tests/api/webhook*.spec.ts`).
- Các file dùng chung (`fixtures/test-data.ts`, `package.json`, `KNOWLEDGE.md`) chỉ có **Chief** (hoặc 1 Merger Worker sau cùng) được phép cập nhật sau khi tất cả Worker hoàn tất. Điều này triệt tiêu hoàn toàn merge conflict và lỗi stale file hash.

---

## 3. Triển khai thực tế song song trên 3 nền tảng

### 3.1 Claude Code — Custom Subagents (`.claude/agents/*.md`) + `Agent` Tool

Claude Code cho phép định nghĩa các subagent chuyên biệt ngay trong repo (`.claude/agents/`) với **model riêng** và **quyền tool giới hạn riêng** (cực kỳ phù hợp Separation of Duties):

```markdown
---
name: qa-independent-verifier
description: "Independent QA Verifier that audits test plans, API/UI specs, and PR diffs for false-green assertions and missing edge cases. Strictly read-only."
model: opus
tools:
  - Read
  - Grep
  - Glob
  - Bash
---

Bạn là **Independent QA Verifier** (KHÔNG phải tác giả đoạn code/test này).
Nhiệm vụ duy nhất:
1. Đối chiếu trực tiếp test suite với PRD gốc (KHÔNG tin lời giải thích của tác giả).
2. Săn các lỗi: Phantom/False-Green Test, thiếu Independent Oracle, thiếu Negative/Concurrency path, vi phạm SQL safety.
3. Chỉ trả về kết luận `INDEPENDENT_VERIFIED` nếu không còn phát hiện `[BLOCKER]`. Nếu còn, trả về `REJECTED` kèm danh sách file:line cụ thể.
TUYỆT ĐỐI không tự ý chỉnh sửa file mã nguồn.
```

**Cách Chief gọi song song trong phiên Claude Code:**
```text
Hãy đóng vai Chief QA Orchestrator cho ticket MS-412:
1. Gọi song song 2 subagent read-only:
   - `api-contract-auditor` kiểm tra `api/checkout-openapi.yaml`
   - `db-migration-auditor` kiểm tra `migrations/202610_voucher.sql`
2. Sau khi tổng hợp rủi ro, giao `playwright-scripter` viết test (chỉ được ghi vào `tests/api/voucher-ms412.spec.ts`).
3. Cuối cùng, bắt buộc gọi `qa-independent-verifier` kiểm chứng độc lập trước khi báo cáo kết quả cho tôi.
```

### 3.2 OpenAI Codex — Parallel `git worktree` Sandboxes & Scoped Skills

Với OpenAI Codex, mô hình mạnh và sạch nhất để tách biệt tuyệt đối file ownership và context là kết hợp **Parallel `git worktree`** (mỗi Worker làm trên một worktree độc lập) + **Verifier chạy bằng `codex review` ở phiên hoàn toàn mới**:

```bash
# Bước 1: Tạo 2 worktree độc lập để tránh đụng file (Single-Writer Ownership)
git worktree add ../wt-api-tests -b qa/ms412-api-tests
git worktree add ../wt-db-audit  -b qa/ms412-db-audit

# Bước 2: Chạy song song 2 Worker Codex với model & scope riêng
(cd ../wt-api-tests && codex exec --model standard \
  "Áp dụng skill api-db-oracle: viết Playwright API tests cho MS-412 chỉ trong tests/api/voucher-ms412.spec.ts và chạy xác nhận.") &

(cd ../wt-db-audit && codex exec --model standard \
  "Chạy read-only SQL migration audit cho migrations/202610_voucher.sql và xuất báo cáo vào reports/ms412-db-audit.md.") &

wait

# Bước 3: Independent Verifier (Context hoàn toàn sạch, nâng tier lên high-reasoning)
(cd ../wt-api-tests && codex review --base main --model high-reasoning \
  "Đóng vai Independent Verifier. Săn False-Green Tests, thiếu race condition, và xác nhận độc lập với docs/prd-voucher-v2.md.")
```

### 3.3 Google Antigravity — Native Orchestrator (`define_subagent` / `invoke_subagent` / `/teamwork` / `/swarm`)

Google Antigravity hỗ trợ sẵn cơ chế điều phối đa tác tử và lưu kết quả tách biệt qua Artifacts:

```yaml
# Khái niệm luồng điều phối trong Antigravity (run_workflow / /teamwork)
workflow: minishop-release-qa-gate
orchestrator:
  tier: pro # Thinking budget cao cho lập kế hoạch & tổng hợp
  steps:
    - name: parallel-read-only-audit
      mode: parallel # Fan-Out (/swarm) trên lát cắt chỉ đọc
      subagents:
        - id: api-auditor
          tier: flash
          scope: ["api/checkout-openapi.yaml"]
          output_artifact: "audit-api.md"
        - id: db-auditor
          tier: flash
          scope: ["migrations/", "mcp:postgres-staging-ro"]
          output_artifact: "audit-db.md"
        - id: pr-edge-scout
          tier: flash
          scope: ["git-diff:main..HEAD"]
          output_artifact: "audit-pr.md"

    - name: write-targeted-tests
      mode: single-writer
      subagent: test-scripter
      tier: flash
      writable_paths: ["tests/api/voucher-ms412.spec.ts"]
      depends_on: [parallel-read-only-audit]

    - name: independent-verification
      mode: isolated-context # Không kế thừa lịch sử suy luận của test-scripter
      subagent: qa-verifier
      tier: pro
      read_only: true
      inputs: ["docs/prd-voucher-v2.md", "tests/api/voucher-ms412.spec.ts"]
      output_artifact: "verification-verdict.md"
```

---

## 4. Khi nào NÊN và KHÔNG NÊN dùng Multi-Agent?

Multi-Agent có **chi phí điều phối (Orchestration Tax)**: mỗi subagent mới đều phải nạp lại system prompt, mô tả tool và bàn giao context. Dùng sai chỗ sẽ vừa chậm hơn vừa đốt gấp 3–4 lần token!

| Tình huống QA | Chọn Single-Agent hay Multi-Agent? | Lý do |
| --- | --- | --- |
| Viết nhanh 3–5 unit/API test cho 1 hàm đơn giản | **Single-Agent** | Chi phí chia nhỏ lớn hơn thời gian làm trực tiếp |
| Format log lỗi CI hoặc tóm tắt 1 Jira ticket | **Single-Agent (Light Tier)** | Tác vụ tuyến tính, không cần tách vai trò |
| Review PR lớn (> 15 file) chạm Payment/Auth | **Multi-Agent (Fan-Out + Critic)** | Giảm context rot, bắt sâu hơn nhờ góc nhìn đối nghịch |
| Thiết kế & viết bộ test mới cho Epic quan trọng | **Multi-Agent (Chief – Worker – Verifier)** | Tránh self-review blindness, đảm bảo `INDEPENDENT_VERIFIED` |
| Chuẩn bị Go/No-Go cho Release Candidate đa nguồn (CI + Jira + DB) | **Multi-Agent (Parallel Gather)** | Rút thời gian tổng hợp từ hàng giờ xuống vài phút |

> [!TIP]
> **Quy tắc vàng khi thiết kế Multi-Agent:** Giữ cho bản bàn giao (handoff payload) giữa các agent thật ngắn gọn và có cấu trúc (JSON hoặc Markdown table < 500 từ kèm file path). Tuyệt đối không ném toàn bộ lịch sử hội thoại thô của Agent A sang cho Agent B.

---

| Điều hướng | Liên kết |
| --- | --- |
| **← Chương trước** | [05 — Workspace, `/compact` & Living Knowledge Base](./05-workspace-compact-and-knowledge-base.md) |
| **Chương tiếp theo** | [07 — Tối ưu Token, Chọn Model & QA AI Best Practices →](./07-token-optimization-model-selection-and-best-practices.md) |
