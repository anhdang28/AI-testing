# Pillar 3 — Practical AI for QA Playbook

> **Cẩm nang thực chiến ứng dụng AI Agent vào toàn bộ vòng đời Kiểm thử Phần mềm (STLC)** — minh họa song song bằng **OpenAI Codex**, **Claude Code**, và **Google Antigravity**, chuẩn hóa theo **ISTQB CT-GenAI v1.1**.

Playbook này không dừng ở lý thuyết "AI có thể viết test case". Đây là tài liệu vận hành thực tế dành cho **Manual QA, Automation QA, SDET và QA Lead** để biến AI Agent thành một cộng sự kiểm thử có kỷ luật: đọc spec trước khi code, kết nối MCP an toàn để lấy context thật, kiểm tra API/DB bằng independent oracle, review PR của Dev dưới góc nhìn rủi ro, vận hành multi-agent không dẫm chân nhau, và tối ưu token/model ở mức bền vững.

---

## Kiến trúc tổng thể của AI-Augmented QA Lifecycle

```mermaid
flowchart LR
    S1["01 Shift-Left & Test Design"] --> S2["02 MCP Connectors (Docs / Tracker / DB RO)"]
    S2 --> S3["03 API, DB & Diff-Aware Regression"]
    S3 --> S4["04 QA PR Review & CI/CD Gates"]
    S4 --> S5["05 Workspace, /compact & Living KB"]
    S5 --> S1
    S6["06 Multi-Agent Orchestration"] -.-> S1
    S6 -.-> S3
    S6 -.-> S4
    S7["07 Token Optimization & Model Strategy"] -.-> S2
    S7 -.-> S5
    S7 -.-> S6
```

> [!IMPORTANT]
> **Nguyên tắc cốt lõi của Playbook:** AI không thay thế trách nhiệm chất lượng của QA. AI là **bộ khuếch đại tốc độ và độ phủ**, còn QA Engineer là **người đặt ranh giới rủi ro, xác minh bằng chứng thực (evidence-based oracle), và chịu trách nhiệm phê duyệt cuối cùng (Human-in-the-Loop)**.

---

## Đối chiếu chuẩn ISTQB CT-GenAI v1.1

Toàn bộ 7 chương của Playbook được thiết kế bám sát 5 chương trong syllabus **ISTQB Certified Tester — Testing with Generative AI (CT-GenAI v1.1)**, chuyển hóa kiến thức chuẩn quốc tế thành quy trình, prompt và guardrail dùng được ngay trên dự án thật.

| Chương ISTQB CT-GenAI v1.1 | Trọng tâm chuẩn ISTQB | Ánh xạ trong Playbook |
| --- | --- | --- |
| **Ch. 1 — Introduction to Generative AI for Software Testing** | Khả năng, giới hạn của LLM, hallucination, non-determinism, vai trò QA trong kỷ nguyên GenAI | [README (Hub)](./README.md), [Ch. 01](./01-shift-left-test-plan-and-test-design.md), [Ch. 07](./07-token-optimization-model-selection-and-best-practices.md) |
| **Ch. 2 — Prompt Engineering for Effective Software Testing** | Cấu trúc prompt rõ ngữ cảnh/ràng buộc, iterative refinement, chain-of-thought, adversarial review | [Ch. 01 — Shift-Left & Test Design](./01-shift-left-test-plan-and-test-design.md), [Ch. 04 — PR Review](./04-pr-review-and-cicd-integration.md) |
| **Ch. 3 — Managing Risks of Generative AI in Software Testing** | Hallucination, false green, data privacy/PII, prompt injection, security boundary, human oversight | [Ch. 02 — MCP Security](./02-mcp-connectors-and-tooling.md), [Ch. 03 — DB Guardrails](./03-api-db-and-regression-testing.md), [Ch. 07 — Top 12 Anti-Patterns](./07-token-optimization-model-selection-and-best-practices.md) |
| **Ch. 4 — LLM-Powered Test Infrastructure** | RAG/Knowledge Base, MCP/Tool calling, Multi-Agent orchestration, CI/CD integration, context management | [Ch. 02 — MCP Connectors](./02-mcp-connectors-and-tooling.md), [Ch. 04 — CI/CD](./04-pr-review-and-cicd-integration.md), [Ch. 05 — Workspace & KB](./05-workspace-compact-and-knowledge-base.md), [Ch. 06 — Multi-Agent](./06-multi-agent-orchestration.md) |
| **Ch. 5 — Deploying & Integrating Generative AI in Test Organizations** | Token cost governance, model selection strategy, skill hygiene, QA Eval sets, đo lường hiệu quả thực tế | [Ch. 05 — Living KB & Evals](./05-workspace-compact-and-knowledge-base.md), [Ch. 07 — Token & Model Strategy](./07-token-optimization-model-selection-and-best-practices.md) |

---

## So sánh thực chiến: OpenAI Codex vs Claude Code vs Google Antigravity

Trong Playbook này, mỗi kỹ thuật quan trọng đều đi kèm ví dụ song song cho 3 nền tảng AI Coding/QA Agent phổ biến nhất hiện nay. Bảng dưới đây giúp team QA chọn đúng công cụ và cấu hình chuẩn ngay từ đầu:

| Tiêu chí | OpenAI Codex | Claude Code | Google Antigravity |
| --- | --- | --- | --- |
| **File chỉ dẫn (Project Instructions)** | `AGENTS.md` (hỗ trợ phân cấp thư mục, override theo scope) | `CLAUDE.md` (phân cấp từ user `~/.claude/` → repo → subfolder) | `GEMINI.md` và rules trong workspace / `.agent/` |
| **Cấu hình chính** | `~/.codex/config.toml` (model, `reasoning_effort`, sandbox, MCP) | `.claude/settings.json` và `~/.claude.json` (permissions, hooks, model) | Workspace settings + `mcp_config.json` + workflow definitions |
| **Khám phá Skills / Reusable Playbooks** | Thư mục `.agents/skills/` hoặc `~/.codex/skills/` (`SKILL.md` frontmatter) | Thư mục `.claude/skills/` & `.claude/commands/` (progressive disclosure) | Thư mục skills/workflows tích hợp, gọi qua slash commands (`/teamwork`, `/swarm`) |
| **Cấu hình MCP Connectors** | Khai báo `[mcp_servers.<name>]` trong `~/.codex/config.toml` | Khai báo trong `.mcp.json` (project scope) hoặc `~/.claude.json` | Khai báo trong `mcp_config.json` (stdio / SSE / streamable HTTP) |
| **Multi-Agent & Subagent Delegation** | Parallel `git worktree` sandboxes, scoped agent roles, `codex review` độc lập | Custom subagents trong `.claude/agents/*.md` + gọi qua `Agent` tool | Native orchestrator: `define_subagent`, `invoke_subagent`, `run_workflow`, `/teamwork`, `/swarm` |
| **Quản lý Context & Compaction** | Thread compaction + mở thread mới với handoff summary ngắn | `/compact [focus instructions]`, `/clear`, auto-compact gần ngưỡng | `/compact`, persistent Artifacts (lưu báo cáo/kế hoạch ngoài chat), thư mục `scratch/` |
| **Bậc Model bền vững (Tiers)** | `mini` / `standard` / `high-reasoning` + `reasoning_effort` (`low`/`medium`/`high`) | `haiku` / `sonnet` / `opus` | `flash_lite` / `flash` / `pro` + thinking budget & Orchestrator |
| **Điểm mạnh nổi bật cho QA** | Chạy sandbox command nhanh, `codex review` sắc bén cho PR diff, kiểm soát `reasoning_effort` rất mượt | Tuân thủ ràng buộc phức tạp tốt, mạnh về phân tích spec sâu, viết Playwright/API sạch, hooks kiểm soát quyền chặt | Điều phối multi-agent tự nhiên, tách biệt Artifacts rõ ràng, phù hợp luồng kiểm thử đa vai trò (Plan → Execute → Verify) |

> [!TIP]
> **Không cần chọn duy nhất một công cụ cho cả team.** Nhiều đội QA vận hành hiệu quả mô hình **Portable QA Kit**: lưu toàn bộ `RULES.md`, `KNOWLEDGE.md`, prompt templates và `SKILL.md` bằng Markdown thuần chuẩn mở, sau đó ánh xạ nhẹ vào `AGENTS.md` (Codex), `CLAUDE.md` (Claude Code) hoặc `GEMINI.md` (Antigravity).

---

## Mục lục 7 chương của Playbook

| Chương | File | Nội dung trọng tâm | Đối tượng phù hợp nhất |
| --- | --- | --- | --- |
| **01** | [01-shift-left-test-plan-and-test-design.md](./01-shift-left-test-plan-and-test-design.md) | Shift-Left Requirement Review (`CONFIRMED`/`INFERRED`/`OPEN QUESTIONS`), Prompt C-T-R & 4D, Risk-Based Test Plan, Manual Test Design (EP/BVA/DT/ST), Manual-to-Automation, 2-Pass Adversarial Review | Manual QA, BA-QA, Automation QA |
| **02** | [02-mcp-connectors-and-tooling.md](./02-mcp-connectors-and-tooling.md) | Kiến trúc MCP, kết nối Docs (Confluence/Notion/Drive/Figma), Comms (Email/Slack), Tracker (Jira/Linear/GitHub), DB Read-Only, luồng xuất Test Report đa công cụ, 4 quy tắc vàng bảo mật MCP | Tất cả QA, QA Lead |
| **03** | [03-api-db-and-regression-testing.md](./03-api-db-and-regression-testing.md) | AI cho API Testing (OpenAPI → Risk Matrix, HMAC/Idempotency, Independent Oracle), DB Testing (Reconciliation, chống JOIN fan-out, SQL guardrails), Diff-Aware Regression (Strategies A–E) & Flake Triage | API/Backend QA, SDET, Automation QA |
| **04** | [04-pr-review-and-cicd-integration.md](./04-pr-review-and-cicd-integration.md) | QA Review PR của Dev (Blast Radius, Edge-Case Scouting, Phantom/False-Green Test Detection, AI Code Smell), GitHub Actions Quality Gates, AI Failure Triage, rủi ro Self-Healing Locators & bảo vệ PII trong CI | SDET, Senior QA, QA Lead |
| **05** | [05-workspace-compact-and-knowledge-base.md](./05-workspace-compact-and-knowledge-base.md) | Kiểm soát Context Rot & `/compact`, tách biệt Kit vs Project Workspace, quy tắc 3 lần copy-paste, Living Knowledge Base có `expiry`/`reverify`, QA Eval Sets để chống tụt chất lượng prompt | Tất cả QA, Staff QA |
| **06** | [06-multi-agent-orchestration.md](./06-multi-agent-orchestration.md) | Tại sao Single-Agent thất bại, 5 mẫu Multi-Agent cho QA (Chief–Worker–Verifier, Fan-Out/Gather, Generator–Critic, Shared-State Lock, Single-Writer), cài đặt thực tế trên Codex, Claude Code & Antigravity | Senior QA, SDET, QA Architect |
| **07** | [07-token-optimization-model-selection-and-best-practices.md](./07-token-optimization-model-selection-and-best-practices.md) | 10 kỹ thuật tiết kiệm Token có số liệu định lượng, Ma trận chọn Model cho 15 tác vụ QA trên Codex/Claude Code/Antigravity, Best Practices & Top 12 Anti-Patterns cần tránh tuyệt đối | Tất cả QA, QA Manager |

---

## Lộ trình đọc nhanh theo vai trò

```mermaid
flowchart TD
    Start["Chọn vai trò của bạn"] --> M["Manual QA / Product QA"]
    Start --> A["Automation QA / SDET"]
    Start --> L["QA Lead / Staff QA"]

    M --> M1["Ch.01 Shift-Left & Test Design"] --> M2["Ch.02 MCP Connectors"] --> M3["Ch.05 Workspace & KB"] --> M4["Ch.07 Model & Anti-Patterns"]
    A --> A1["Ch.03 API, DB & Regression"] --> A2["Ch.04 PR Review & CI/CD"] --> A3["Ch.06 Multi-Agent"] --> A4["Ch.07 Token & Model Strategy"]
    L --> L1["Ch.02 MCP Security"] --> L2["Ch.05 Living KB & Evals"] --> L3["Ch.06 Multi-Agent Governance"] --> L4["Ch.07 Cost & Best Practices"]
```

---

## Quy ước dữ liệu minh họa trong toàn bộ Playbook

Mọi ví dụ prompt, schema database, API payload, Jira ticket và CI log trong 7 chương đều sử dụng hệ sinh thái mô phỏng thống nhất:

- **`MiniShop`**: Ứng dụng thương mại điện tử mẫu (giỏ hàng, mã giảm giá voucher, thanh toán, hủy đơn, hoàn tiền).
- **`Wallet ABC`**: Ví điện tử tích hợp webhook thanh toán, kiểm tra idempotency và đối soát số dư sổ cái (ledger reconciliation).
- **`MiniShop SupportBot`**: Trợ lý hỗ trợ khách hàng có đọc chính sách đổi trả và tra cứu trạng thái đơn hàng.

---

| Điều hướng | Liên kết |
| --- | --- |
| **Về trang chủ Repository** | [AI-testing Root README](../README.md) |
| **Chương tiếp theo** | [01 — Shift-Left, Test Plan & Test Design →](./01-shift-left-test-plan-and-test-design.md) |
