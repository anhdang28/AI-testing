# Pillar 2 — Lean Multi-Agent QA Skills & Agent Kit (`02-qa-skills-and-agents`)

> [!IMPORTANT]
> Đây là **bộ QA Agent Kit đa công cụ (Cross-Tool QA Agent Kit)** sẵn sàng triển khai cho **Claude Code**, **OpenAI Codex**, và **Google Antigravity**, được tinh gọn theo kiến trúc thực chiến **5 Core Agents · 4 Stages (`Fast-Track` vs `Full`) · 12 Modular Skills · Executable Gate CLI**. Bộ kit đóng gói kỷ luật kỹ thuật QA bền vững: phân tách nhiệm vụ nghiêm ngặt, cổng duyệt gom nhóm (Batched Human Gates), bộ chỉ số coverage trung thực (`D/N`, `A/N`, `V/N`, `VA/A`), bảo vệ trạng thái dùng chung (`Snapshot → Restore → Re-read`), kiểm thử hệ thống AI (`ai-system-testing`), báo lỗi chuẩn ISTQB dạng HTML có cổng kiểm định chống bug giả (`bug-reporting`), và cơ sở tri thức sống có hạn sử dụng (`Expiry-Tracked Knowledge Base`).

---

## 1. Kiến trúc 5 Core Agents & 4 Stages (`Fast-Track` vs `Full`)

Thay vì dồn mọi việc vào một "Super QA Prompt" dễ tự chấm `PASS`, hoặc chia nhỏ quá mức gây tốn token và đứt gãy ngữ cảnh cho ticket thường ngày, kiến trúc này tối ưu vào **5 vai trò không chồng lấn** và **2 luồng chạy thông minh**:
- **`fast-track`** *(mặc định ~70% ticket hằng ngày — bug fix, thay đổi UI/API nhỏ)*: chỉ chạy **3 agents** (`qa-chief`, `qa-executor`, `qa-verifier`) qua `01 → 02 → 03`, bỏ qua `04-debrief`.
- **`full`** *(Epics, Payment/Money Math, Auth/RBAC, DB Migration, AI/LLM như `MiniShop SupportBot`, Release lớn)*: chạy đủ **5 agents** qua `01 → 02 → 03 → 04` (tùy chọn).

```mermaid
flowchart TD
    USER["QA Engineer / Ticket or PR Request"] --> CHIEF["qa-chief (Orchestrator - Heavy Tier)"]
    CHIEF -->|"Step 0: Route via INDEX.md + Intake Missing Links/Repo/.env"| WS["Project Workspace (CONTEXT / RULES / KNOWLEDGE / DATA)"]
    CHIEF --> MODE{"Choose Execution Mode"}

    MODE -->|"fast-track (~70% Everyday Tickets)"| S1["Stage 01: 01-analyze-and-design (qa-executor -> 01-plan-and-cases.md)"]
    MODE -->|"full (Epics / Payment / Auth / Migration / AI)"| S1

    S1 --> G1{"Batched Human Gate 1: Scope N + Open Questions + Staging Plan"}
    G1 -->|"Changes Requested"| S1
    G1 -->|"APPROVED"| S2["Stage 02: 02-execute-and-audit (qa-executor -> 02-execution-evidence.md)"]

    S2 -.->|"On Demand (Full / Escalated): PR Audit & SRE RCA"| REV["qa-reviewer-debugger (Heavy Tier - Strict Read-Only)"]
    REV -.->|"Pass 1-2 Findings / Multi-Hypothesis RCA"| S2

    S2 -->|"Raw Evidence (NO Early Cleanup)"| VER["Stage 03a: qa-verifier (Isolated Session - Standard, Escalates Heavy)"]
    VER -->|"Verdict = FAIL (Loop Back)"| CHIEF
    VER -->|"Fast-Track: Locked Verdict + D/N, A/N, V/N, VA/A"| G2{"Human Gate 2: Sign-Off + Cleanup / Restore & Re-read"}
    VER -->|"Full Mode: Locked Facts"| REP["Stage 03b: qa-reporter (Light Tier -> Screen-1 Risk-First Draft)"]
    REP -->|"03-verdict-report.md"| G2

    G2 -->|"Fast-Track Done (Skip Stage 04)"| DONE_FT["Ticket Closed + Env Restored & Re-read"]
    G2 -->|"Full Mode & New Facts/Traps/Rules"| S4["Stage 04 (Optional): qa-reporter (Standard Tier -> 04-debrief.md)"]
    S4 -->|"HISTORY / KNOWLEDGE (Expiry) / RULES / Golden Eval"| G3{"Human Gate 3: Approve Long-Term Memory"}
    G3 -->|"APPROVED"| WS
```

> [!TIP]
> Xem cấu hình định tuyến máy đọc tại [config/agent-routing.json](./config/agent-routing.json) và bộ Hiến pháp vận hành 11 điều khoản tại [RULES.md](./RULES.md).

---

## 2. Danh mục 5 Core Agents, 4 Stages & 12 Modular Skills

### 2.1. 5 Core Agents (`./agents/`)

| # | Agent | Role Type | Model Tier | Access Level | Trách nhiệm cốt lõi | Charter |
| :---: | :--- | :--- | :---: | :--- | :--- | :--- |
| 1 | **`qa-chief`** | Orchestrator | `heavy` | `coordinator` | Định tuyến `INDEX.md`, Step 0 Pre-Flight Resource Intake (hỏi & lưu links/repo/`.env` path trước khi test), triage `OPEN QUESTION` (`qa-executor → qa-chief → Human`, cấm suy diễn), chọn `fast-track`/`full`, canh 3 Human Gates, Single-Writer Lock, 5 bước Shared-State Protection | [agents/qa-chief.md](./agents/qa-chief.md) |
| 2 | **`qa-executor`** | Producer | `standard` | `workspace-and-repo-write-controlled-env` | Hợp nhất thiết kế & thực thi: Shift-Left spec (`CONFIRMED`/`INFERRED`/`OPEN QUESTION`), ISTQB test design, API/DB/Web E2E/AI-system automation & raw evidence | [agents/qa-executor.md](./agents/qa-executor.md) |
| 3 | **`qa-reviewer-debugger`** | Specialist-Advisor *(on demand)* | `heavy` | `strict-read-only` | Two-Pass Adversarial PR Review (săn bug & phantom tests), SRE Multi-Hypothesis RCA, và tư vấn Go/No-Go trade-off rủi ro cao | [agents/qa-reviewer-debugger.md](./agents/qa-reviewer-debugger.md) |
| 4 | **`qa-verifier`** | Independent Checker | `standard` *(escalates `heavy`)* | `strict-read-only` | **Phiên cô lập tuyệt đối** với `qa-executor`; đọc thẳng nguồn gốc, neo theo `Case ID` (không dùng số dòng), khóa Verdict & `D/N · A/N · V/N · VA/A` | [agents/qa-verifier.md](./agents/qa-verifier.md) |
| 5 | **`qa-reporter`** | Communicator-Curator | `light` *(report)* / `standard` *(debrief)* | `read-only-plus-draft` | Soạn báo cáo Screen-1 Risk-First từ dữ liệu đã khóa (Stage 03) và đề xuất `HISTORY.md` / `KNOWLEDGE.md` (có `Expiry`) / `RULES.md` / Golden Eval (Stage 04); **ZERO** shell/DB/publish | [agents/qa-reporter.md](./agents/qa-reporter.md) |

### 2.2. 4 Canonical Stages (`Fast-Track` vs `Full`)

| Stage ID | Artifact File | `Fast-Track` (~70%) | `Full` (~30%) | Single-Writer | Cổng & Sản phẩm đầu ra |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **`01-analyze-and-design`** | `01-plan-and-cases.md` *(+ optional `01-test-cases.csv` UTF-8 BOM)* | Bắt buộc | Bắt buộc | `qa-executor` | Intake + Shift-Left (`CONFIRMED`/`INFERRED`/`OPEN QUESTION`) + ISTQB cases + Automation Decision (`Reuse`/`Automate`/`Manual`/`Deferred`) + export Excel/Google Sheets (`qa-gate.mjs export-csv`) + **Batched Human Gate 1** |
| **`02-execute-and-audit`** | `02-execution-evidence.md` | Bắt buộc | Bắt buộc | `qa-executor` | Precheck + Snapshot/Time-Box, viết & chạy API/DB/E2E/AI tests, thu thập raw evidence **KHÔNG cleanup sớm**; gọi `qa-reviewer-debugger` khi cần PR Audit hoặc RCA |
| **`03-verify-and-report`** | `03-verdict-report.md` | Bắt buộc *(compact summary)* | Bắt buộc *(audience draft)* | `qa-verifier` → `qa-reporter` | `qa-verifier` khóa Verdict & `D/N · A/N · V/N · VA/A` tách biệt Execution (`PASS/FAIL/FLAKY/BLOCKED/NOT RUN`) → `qa-reporter` soạn draft → **Human Gate 2** (Sign-Off + Cleanup/Restore & Re-read) |
| **`04-debrief`** *(optional)* | `04-debrief.md` | Bỏ qua | Tùy chọn *(khi có bài học mới)* | `qa-reporter` | Đề xuất `HISTORY.md`, `KNOWLEDGE.md` (đủ `Source`, `Re-verify Method`, `Expiry`), `RULES.md`, Golden-Ticket Eval → **Human Gate 3** |

### 2.3. 12 Modular QA Skills (`./skills/`)

| # | Skill | Primary Consumers | Mục đích & Phạm vi | Skill Spec |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **`run-ticket`** | `qa-chief`, `qa-executor` | Điều phối vòng đời 4 giai đoạn (`fast-track` vs `full`), quản lý trạng thái resumable & 3 Batched Human Gates | [skills/run-ticket/SKILL.md](./skills/run-ticket/SKILL.md) |
| 2 | **`spec-refinement`** | `qa-executor`, `qa-verifier`, `qa-reviewer-debugger` | Phân rã PRD/Spec/Diff, đối chiếu code, tách nhãn `CONFIRMED` / `INFERRED` / `OPEN QUESTION` | [skills/spec-refinement/SKILL.md](./skills/spec-refinement/SKILL.md) |
| 3 | **`test-case-design`** | `qa-executor`, `qa-verifier`, `qa-reviewer-debugger` | Thiết kế test theo ISTQB (EP, BVA, Decision Table, State Transition, Risk-Based), khóa `Confirmed Scope (N)` & `D/N` | [skills/test-case-design/SKILL.md](./skills/test-case-design/SKILL.md) |
| 4 | **`api-testing`** | `qa-executor`, `qa-verifier`, `qa-reviewer-debugger` | Kiểm thử contract REST/GraphQL, schema, auth/RBAC, idempotency, webhook retry, rate limit & negative payloads | [skills/api-testing/SKILL.md](./skills/api-testing/SKILL.md) |
| 5 | **`db-testing`** | `qa-executor`, `qa-verifier`, `qa-reviewer-debugger` | Xác minh toàn vẹn DB, ACID/locking (`SELECT ... FOR UPDATE`), làm tròn tiền tệ (`Wallet ABC`, `MiniShop`) & truy vấn `RO-*` | [skills/db-testing/SKILL.md](./skills/db-testing/SKILL.md) |
| 6 | **`web-e2e-testing`** | `qa-executor`, `qa-verifier` | Tự động hóa Playwright chuẩn sản xuất: semantic locators, web-first assertions, trace zip, zero `waitForTimeout` | [skills/web-e2e-testing/SKILL.md](./skills/web-e2e-testing/SKILL.md) |
| 7 | **`ai-system-testing`** | `qa-executor`, `qa-verifier`, `qa-reviewer-debugger` | Đánh giá hệ thống LLM/RAG/Agent (`MiniShop SupportBot`): golden evals, groundedness, prompt injection, PII refusal, drift & latency | [skills/ai-system-testing/SKILL.md](./skills/ai-system-testing/SKILL.md) |
| 8 | **`pr-review-qa`** | `qa-reviewer-debugger` | Two-Pass Adversarial PR Review săn race conditions, trust boundaries, AI code smells & phantom tests | [skills/pr-review-qa/SKILL.md](./skills/pr-review-qa/SKILL.md) |
| 9 | **`root-cause-debug`** | `qa-reviewer-debugger` | Điều tra sự cố chuẩn SRE: timeline correlation + 2–3 giả thuyết cạnh tranh có phép thử loại trừ | [skills/root-cause-debug/SKILL.md](./skills/root-cause-debug/SKILL.md) |
| 10 | **`bug-reporting`** | `qa-executor`, `qa-reviewer-debugger`, `qa-reporter` | Xác nhận bug thật qua `qa-reviewer-debugger`, xuất HTML Bug Report chuẩn ISTQB CTFL v4.0.1 kèm test data & ảnh chụp, hỏi Human trước khi tạo/comment Jira | [skills/bug-reporting/SKILL.md](./skills/bug-reporting/SKILL.md) |
| 11 | **`test-reporting`** | `qa-reporter` | Soạn báo cáo Screen-1 Risk-First theo đối tượng với `D/N`, `A/N`, `V/N`, `VA/A` tách biệt Execution counts | [skills/test-reporting/SKILL.md](./skills/test-reporting/SKILL.md) |
| 12 | **`knowledge-debrief`** | `qa-reporter` | Đúc kết bài học Stage 04: tách `KNOWLEDGE.md` (có `Expiry`), `RULES.md` (vĩnh viễn), `HISTORY.md` & Golden-Ticket Eval | [skills/knowledge-debrief/SKILL.md](./skills/knowledge-debrief/SKILL.md) |

---

## 3. ISTQB Standards Alignment Matrix

Bộ QA Agent Kit này ánh xạ trực tiếp các chuẩn mực kiểm thử quốc tế mới nhất vào từng agent, skill và cổng kiểm tra tự động:

| ISTQB Standard | Core Syllabus Domains Covered | Mapping trong QA Agent Kit (`02-qa-skills-and-agents`) |
| :--- | :--- | :--- |
| **ISTQB CTFL v4.0.1** *(Foundation Level)* | - Test Process, Independence of Testing & Shift-Left<br>- Black-box Techniques (EP, BVA, Decision Table, State Transition)<br>- Risk-Based Testing, Test Monitoring & Honest Reporting<br>- Configuration & Test Environment Management | - `qa-verifier` độc lập tuyệt đối (`check-separation` CLI gate) & Stage 01 Shift-Left (`spec-refinement`)<br>- `test-case-design` bắt buộc EP/BVA/Decision Table/State Transition & Traceability Matrix<br>- `RULES.md §11` (`D/N`, `A/N`, `V/N`, `VA/A` + Execution counts) & `test-reporting` Screen-1 Risk-First<br>- `RULES.md §6` (5-step Shared-State Protection) & `workspace-template/DATA.md` isolation |
| **ISTQB CT-GenAI v1.1** *(Testing with Generative AI)* | - Structured Prompt Engineering & Multi-Agent Orchestration<br>- Mitigating Hallucinations, Automation Bias & Non-Determinism<br>- Human-in-the-Loop Governance & Data Privacy (Zero Leakage)<br>- Evaluating & Auditing AI-Generated Test Assets | - 5 Core Agents + `config/agent-routing.json` + 3-Tier Model Strategy (`light`/`standard`/`heavy`)<br>- `qa-verifier` chống self-verification bias; `qa-reviewer-debugger` Pass 2 săn **phantom tests** sinh bởi AI<br>- 3 Batched Human Gates (`RULES.md §5`) + tách biệt Kit và Workspace (`INDEX.md`)<br>- `scripts/qa-gate.mjs` + `knowledge-debrief` với `Expiry` & Golden-Ticket Eval |
| **ISTQB CT-AI v2.0** *(Testing AI-Based Systems)* | - Quality Characteristics of AI Systems (Functional Correctness, Robustness, Security/Safety, Explainability)<br>- Handling Non-Deterministic Oracles & Benchmark/Golden Datasets<br>- Prompt Injection, Data/PII Leakage & RAG Groundedness<br>- Concept Drift, Model/Knowledge Staleness & Continuous Evaluation | - `ai-system-testing` cho `MiniShop SupportBot` (rubric-based & golden JSONL evaluation)<br>- `qa-executor` + `qa-verifier` xác minh bằng raw eval JSONL thay vì cảm tính<br>- Kiểm thử adversarial (prompt injection, unauthorized PII query như `OQ-03`) & RAG citation grounding<br>- `KNOWLEDGE.md` `Expiry` (`check-knowledge` CLI gate) + Golden-Ticket Eval regression loop ở Stage 04 |

---

## 4. Executable Quality Gate CLI (`scripts/qa-gate.mjs`)

Quy tắc trên giấy dễ bị bỏ qua — vì vậy bộ Kit tích hợp sẵn **công cụ kiểm tra cổng chất lượng chạy trực tiếp trên Node.js 22+ (zero external dependencies)** tại [scripts/qa-gate.mjs](./scripts/qa-gate.mjs):

```bash
# 1. Xác thực toàn vẹn config/agent-routing.json, 5 agent charters, 12 skills & 4 stages
node 02-qa-skills-and-agents/scripts/qa-gate.mjs check-routing

# 2. Chặn lỗi tự làm tự chấm (SELF_REVIEW) giữa Producer và Independent Verifier
node 02-qa-skills-and-agents/scripts/qa-gate.mjs check-separation \
  --producer-session sess-exec-204 \
  --verifier-session sess-verify-204 \
  --producer-agent qa-executor \
  --verifier-agent qa-verifier

# 3. Xác thực bất biến toán học Honest Coverage (D/N, A/N, V/N, VA/A) & chặn READY giả khi V < N
node 02-qa-skills-and-agents/scripts/qa-gate.mjs check-coverage \
  --n 18 --d 18 --a 12 --v 16 --va 12 --verdict "READY WITH RISKS"

# 4. Quét hạn sử dụng (Expiry) của KNOWLEDGE.md để chặn tri thức quá hạn (EXPIRED)
node 02-qa-skills-and-agents/scripts/qa-gate.mjs check-knowledge \
  02-qa-skills-and-agents/workspace-template/KNOWLEDGE.md --date 2026-04-20

# 5. Xuất bảng Test Cases từ 01-plan-and-cases.md sang 01-test-cases.csv (UTF-8 BOM) mở chuẩn trên Excel / Google Sheets
node 02-qa-skills-and-agents/scripts/qa-gate.mjs export-csv \
  <path-to-ticket>/01-plan-and-cases.md --out <path-to-ticket>/01-test-cases.csv
```

| Subcommand | Exit Code `0` (Pass) | Exit Code `1` (Gate Blocked) |
| :--- | :--- | :--- |
| `check-routing` | Đủ 4 stages chuẩn, mọi agent/skill tham chiếu tồn tại, YAML frontmatter hợp lệ, mọi agent đặt `canVerifyOwnWork: false` | Thiếu file charter/skill, sai tên agent trong stage, thiếu frontmatter `name`/`description`, hoặc sai cờ phân tách |
| `check-separation` | `producerSession !== verifierSession`, `producerAgent !== verifierAgent`, và `verifierAgent === "qa-verifier"` | Trả mã `SELF_REVIEW` khi dùng chung phiên hoặc dùng nhầm agent kiểm chứng |
| `check-coverage` | Thỏa `0 <= va <= a <= n`, `va <= v <= n`, `0 <= d <= n`, và không cấp `READY` khi `v < n` hay `n === 0` | Trả mã `READY_BLOCKED` hoặc báo vi phạm bất biến toán học (không bao giờ trả `100%` khi mẫu số bằng `0`) |
| `check-knowledge` | Toàn bộ bảng tri thức có `Expiry` chuẩn `YYYY-MM-DD` và chưa quá ngày tham chiếu | Liệt kê chính xác dòng `EXPIRED` hoặc thiếu/sai định dạng ngày `Expiry` |
| `export-csv` | Trích xuất bảng test cases từ `01-plan-and-cases.md` ra `01-test-cases.csv` (có UTF-8 BOM hiển thị chuẩn tiếng Việt trên Excel / Google Sheets) | File nguồn không tồn tại hoặc không tìm thấy bảng Test Cases hợp lệ |

---

## 5. Tách biệt Kit và Project Workspace (Kit vs Workspace Separation)

```text
[REPO 1: QA Agent Kit — Public / Shared Across All Teams]
02-qa-skills-and-agents/
├── RULES.md                    # Hiến pháp chung 11 điều khoản (Single Source of Truth)
├── config/agent-routing.json   # Cấu hình định tuyến 5 agents, 4 stages (fast-track/full) & 11 skills
├── scripts/qa-gate.mjs         # Executable Quality Gate CLI (4 cổng kiểm tra cơ học)
├── agents/*.md                 # 5 bản mô tả vai trò (qa-chief, qa-executor, qa-reviewer-debugger, qa-verifier, qa-reporter)
├── skills/*/SKILL.md           # 11 kỹ năng chuyên môn hóa tái sử dụng
└── workspace-template/         # Mẫu khởi tạo sạch (copy khi mở dự án mới)

[REPO 2: Team QA Workspace — Private per Team / Org]
<qa-workspace>/
├── INDEX.md                    # Router đa dự án (minishop, wallet-abc, ...)
└── projects/
    └── minishop/
        ├── CONTEXT.md          # Environments, Sources of Truth, RO-* Allowlist
        ├── RULES.md            # Luật đặc thù & Standing Approvals của MiniShop
        ├── KNOWLEDGE.md        # Sự thật thực nghiệm có Expiry
        ├── DATA.md             # Pool tài khoản (env vars) & Active Locks
        ├── HISTORY.md          # Nhật ký debrief ticket
        ├── OPEN-QUESTIONS.md   # Câu hỏi mở chờ PM/Dev chốt
        └── tickets/MS-204/     # Hồ sơ 01-plan-and-cases.md -> 04-debrief.md (optional)
```

Khởi tạo workspace mới bằng cách sao chép toàn bộ thư mục [workspace-template/](./workspace-template/):
- [INDEX.md](./workspace-template/INDEX.md) · [CONTEXT.md](./workspace-template/CONTEXT.md) · [RULES.md](./workspace-template/RULES.md) · [KNOWLEDGE.md](./workspace-template/KNOWLEDGE.md) · [DATA.md](./workspace-template/DATA.md) · [HISTORY.md](./workspace-template/HISTORY.md) · [OPEN-QUESTIONS.md](./workspace-template/OPEN-QUESTIONS.md) · [ticket-stages-01-to-04.md](./workspace-template/ticket-stages-01-to-04.md)

---

## 6. Hướng dẫn Cài đặt Đa công cụ (Cross-Tool Setup)

### 6.1. Claude Code

```bash
mkdir -p .claude/agents .claude/skills
cp -R 02-qa-skills-and-agents/agents/* .claude/agents/
cp -R 02-qa-skills-and-agents/skills/* .claude/skills/

cat <<'EOF' >> CLAUDE.md

## QA Agent Kit Operating Rules
- Đọc và tuân thủ toàn bộ 11 điều khoản tại: `02-qa-skills-and-agents/RULES.md`
- Định tuyến 5 agents, 4 stages (`fast-track`/`full`) & 11 skills theo: `02-qa-skills-and-agents/config/agent-routing.json`
- Chạy cổng kiểm tra tự động: `node 02-qa-skills-and-agents/scripts/qa-gate.mjs check-routing`
- QA Workspace Router: `<path-to-your-qa-workspace>/INDEX.md`
EOF
```

- **Cách gọi nhanh**: *"Act as `qa-chief`, run `MS-204` in `full` mode from Stage `01-analyze-and-design` using our QA workspace"* (hoặc bỏ chỉ định mode để `qa-chief` tự chọn `fast-track` cho ticket thường ngày).

### 6.2. OpenAI Codex

```bash
mkdir -p .codex/skills
cp -R 02-qa-skills-and-agents/skills/* .codex/skills/

cat <<'EOF' >> AGENTS.md

## QA Agent Kit Constitution
- Follow all 11 sections in `02-qa-skills-and-agents/RULES.md`.
- Enforce 5-agent, 4-stage routing (`fast-track` vs `full`) from `02-qa-skills-and-agents/config/agent-routing.json`.
- Load agent charters from `02-qa-skills-and-agents/agents/<agent>.md` and isolate `qa-verifier` in a separate session from `qa-executor`.
- Validate gates with `node 02-qa-skills-and-agents/scripts/qa-gate.mjs`.
- Project workspace router: `<path-to-your-qa-workspace>/INDEX.md`.
EOF
```

- **Cách gọi nhanh**: Gọi tường minh `$run-ticket`, `$ai-system-testing`, `$pr-review-qa`, và luôn mở phiên riêng biệt khi chạy `qa-verifier` (xác thực qua `qa-gate.mjs check-separation`).

### 6.3. Google Antigravity

```bash
mkdir -p .agents/skills
cp -R 02-qa-skills-and-agents/skills/* .agents/skills/

cat <<'EOF' >> GEMINI.md

## QA Agent Kit Operating Rules
- Follow `02-qa-skills-and-agents/RULES.md` and `02-qa-skills-and-agents/config/agent-routing.json`.
- Instantiate separate subagents from `02-qa-skills-and-agents/agents/*.md` so `qa-executor` never verifies its own work (`qa-verifier` must run in an isolated subagent session).
- Validate routing, separation, coverage, and knowledge expiry via `node 02-qa-skills-and-agents/scripts/qa-gate.mjs`.
- Project workspace router: `<path-to-your-qa-workspace>/INDEX.md`.
EOF
```

---

## 7. Battle-Tested Lessons Built Into This Kit (10 Bài học Thực chiến hóa thành Luật cứng)

| # | Sự cố / Cái bẫy thực tế (Real-World Failure Mode) | Rào chắn bắt buộc được tích hợp trong Kit | Điều khoản & Công cụ |
| :---: | :--- | :--- | :--- |
| **1** | **Over-engineered 9-agent / 7-stage overhead** làm ticket bug fix nhỏ tốn quá nhiều vòng handoff và token | Tinh gọn còn **5 Core Agents + 4 Stages** và chế độ mặc định **`fast-track`** (~70% ticket chỉ dùng 3 agents, bỏ qua Stage 04) | [config/agent-routing.json](./config/agent-routing.json), [agents/qa-chief.md](./agents/qa-chief.md) |
| **2** | **Model tầng `light` tự ý chạy lệnh / gọi connector ngoài phạm vi** gây tác dụng phụ | Tầng `light` chỉ gán cho `qa-reporter` ở Stage 03 với quyền `read-only-plus-draft`; **ZERO** shell, DB, hay external connector | [RULES.md §4 & §8](./RULES.md), [agents/qa-reporter.md](./agents/qa-reporter.md) |
| **3** | **Line-Number Drift**: tham chiếu kiểm chứng theo số dòng bị trượt ngay khi sửa vài dòng đầu file | Cấm dùng số dòng trần; `qa-verifier` & `qa-reviewer-debugger` neo cứng theo **`Case ID` (`TC-01`), `file :: symbol()`, `record_id`, `build_sha`** | [RULES.md §7](./RULES.md), [agents/qa-verifier.md](./agents/qa-verifier.md) |
| **4** | **Shared Config Race Condition**: bật feature flag trên `staging` rồi quên khôi phục làm vỡ môi trường cả team | Khóa cứng quy trình 5 bước **Precheck → Snapshot → Time-Box (<=15m) → Verify → Restore & Re-read** | [RULES.md §6](./RULES.md), [workspace-template/RULES.md](./workspace-template/RULES.md) |
| **5** | **Cleanup Before Verification**: teardown xóa mất bản ghi DB trước khi kiểm toán độc lập | Thứ tự bất biến **Execute → Capture Evidence → Independent Verify → Human Gate 2 → Cleanup**; mất bằng chứng → hạ thành `UNVERIFIED` | [RULES.md §7](./RULES.md), [workspace-template/DATA.md](./workspace-template/DATA.md) |
| **6** | **Phantom Tests & Fake-Green Assertions**: AI viết `expect(res).toBeDefined()` hoặc mock luôn hàm đang test khiến CI xanh giả | `qa-reviewer-debugger` săn phantom test ở Pass 2; `qa-verifier` kiểm toán assertion trên mã thật và hạ `VA/A` ngay khi phát hiện | [agents/qa-reviewer-debugger.md](./agents/qa-reviewer-debugger.md), [agents/qa-verifier.md](./agents/qa-verifier.md) |
| **7** | **Self-Verification Hallucination Loop**: cùng 1 phiên agent vừa viết test vừa tự kết luận "tất cả đều pass" | Tách phiên cô lập bắt buộc giữa `qa-executor` và `qa-verifier` (`canVerifyOwnWork: false`), kiểm tra cơ học bằng `qa-gate.mjs check-separation` | [RULES.md §1](./RULES.md), [scripts/qa-gate.mjs](./scripts/qa-gate.mjs) |
| **8** | **Ảo giác "100% Passed" che giấu phạm vi chưa chạy hoặc chưa verify** | Công khai tách biệt **`D/N`, `A/N`, `V/N`, `VA/A`** với **Raw Execution (`PASS/FAIL/FLAKY/BLOCKED/NOT RUN`)**; chặn `READY` khi `V < N` qua `qa-gate.mjs check-coverage` | [RULES.md §11](./RULES.md), [scripts/qa-gate.mjs](./scripts/qa-gate.mjs) |
| **9** | **Stale Knowledge Poisoning**: bám theo ghi chú cũ 6 tháng trước khi hệ thống hay vector index đã đổi | Mọi mục `KNOWLEDGE.md` bắt buộc có `Source`, `Re-verify Method`, `Expiry`; quét tự động qua `qa-gate.mjs check-knowledge` | [RULES.md §9](./RULES.md), [workspace-template/KNOWLEDGE.md](./workspace-template/KNOWLEDGE.md) |
| **10** | **Biến giả định thành yêu cầu & Dual-Writer Conflict** | Tách nhãn `CONFIRMED`/`INFERRED`/`OPEN QUESTION` gom vào **Batched Human Gate 1**; thi hành **Single-Writer Lock** & vòng đời `DRAFT → IN_REVIEW → APPROVED / STALE` | [RULES.md §8 & §10](./RULES.md), [workspace-template/ticket-stages-01-to-04.md](./workspace-template/ticket-stages-01-to-04.md) |
