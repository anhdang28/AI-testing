# Pillar 2 — Multi-Agent QA Skills & Agent Kit (`02-qa-skills-and-agents`)

> [!IMPORTANT]
> Đây là **bộ QA Agent Kit đa công cụ (Cross-Tool QA Agent Kit)** sẵn sàng triển khai cho **Claude Code**, **OpenAI Codex**, và **Google Antigravity**. Bộ kit đóng gói kỷ luật kỹ thuật QA thực chiến: phân tách nhiệm vụ nghiêm ngặt, pipeline 7 giai đoạn cho ticket, bộ chỉ số coverage trung thực (`D/N`, `A/N`, `V/N`, `VA/A`), bảo vệ trạng thái dùng chung (Snapshot → Restore → Re-read), và cơ sở tri thức sống có hạn sử dụng (`Expiry-Tracked Knowledge Base`).

---

## 1. Kiến trúc Đa Agent (Multi-Agent Separation-of-Duties Architecture)

Thay vì dồn mọi việc vào một "Super QA Prompt" duy nhất — nơi AI dễ tự viết test lỏng lẻo, tự chấm `PASS`, xóa mất bằng chứng rồi báo cáo màu hồng — kiến trúc này chia nhỏ trách nhiệm thành **9 Agent chuyên biệt**, **10 Skill tái sử dụng**, và các **Human Decision Gates** bắt buộc.

```mermaid
flowchart TD
    USER["QA Engineer / Ticket Request"] --> CHIEF["chief (Orchestrator - Standard Tier)"]
    CHIEF -->|"Route via INDEX.md & Load Context"| WS["Project Workspace (CONTEXT / RULES / KNOWLEDGE / DATA)"]

    subgraph WORKERS["Producers & Specialists"]
        TESTER["tester (Spec, Estimation, Scenarios, Env Exec)"]
        CODETEST["code-tester (Diff Strategies A-E, Playwright/API/DB)"]
        REVIEWER["code-reviewer (Adversarial Two-Pass PR Audit)"]
        DEBUGGER["debugger (Evidence-First Multi-Hypothesis RCA)"]
        BRAIN["brainstormer (Risk & Trade-Off Advisor)"]
    end

    CHIEF -->|"Stage 01, 02, 03, 05"| TESTER
    CHIEF -->|"Stage 04, 05 Automation"| CODETEST
    CHIEF -->|"Stage 04 PR Audit"| REVIEWER
    CHIEF -->|"On Failure / Flaky"| DEBUGGER
    CHIEF -->|"High Risk / Trade-Off"| BRAIN

    TESTER -->|"Raw Evidence (No Early Cleanup)"| GATE1{"Human Gate 1: Scope & Shared-State Approval"}
    CODETEST -->|"Tests + Traces"| GATE1

    GATE1 -->|"Direct Source & RO-* Audit"| VERIFIER["verifier (Independent Read-Only Checker - Heavy Tier)"]
    VERIFIER -->|"Verdict = FAIL (Loop Back)"| CHIEF
    VERIFIER -->|"Verdict = PASS / PARTIAL + Locked D/N, A/N, V/N, VA/A"| REPORTER["reporter (Read-Only Draft Reporter - Light Tier)"]

    REPORTER -->|"Screen-1 Risk-First Draft"| GATE2{"Human Gate 2: Publish Report & Trigger Restore/Cleanup"}
    GATE2 -->|"Stage 07 Post-Ticket"| DEBRIEFER["debriefer (Knowledge & History Curator)"]
    DEBRIEFER -->|"Proposals with Source / Re-verify / Expiry"| GATE3{"Human Gate 3: Approve Memory Updates"}
    GATE3 -->|"Update HISTORY / KNOWLEDGE / RULES"| WS
```

> [!TIP]
> Xem cấu hình định tuyến đầy đủ dạng JSON tại [config/agent-routing.json](./config/agent-routing.json) và bộ Hiến pháp vận hành 11 điều khoản tại [RULES.md](./RULES.md).

---

## 2. Danh mục 9 Agents & 10 Skills

### 2.1. Toàn bộ 9 Agent Definitions (`./agents/`)

| Agent | Role Type | Model Tier | Access Level | Trách nhiệm cốt lõi | Charter |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **`chief`** | Orchestrator | `standard` | `coordinator` | Định tuyến dự án, lập kế hoạch 7 stage, giữ Human Gates, ủy quyền, snapshot/restore shared state | [agents/chief.md](./agents/chief.md) |
| **`tester`** | Worker | `standard` | `workspace-write + controlled-env` | Spec refinement (`CONFIRMED`/`INFERRED`/`OPEN QUESTION`), estimation, test design ISTQB, API/DB/Exploratory execution | [agents/tester.md](./agents/tester.md) |
| **`code-tester`** | Worker | `standard` | `repo-write + local-exec` | Chọn chiến lược test theo git diff (`A–E`), viết Playwright/API/DB automation chống flaky & fake-green | [agents/code-tester.md](./agents/code-tester.md) |
| **`code-reviewer`** | Advisor-Reviewer | `heavy` | `strict-read-only` | Two-Pass Adversarial PR Review: blast radius, race conditions, trust boundaries, AI code smells & phantom tests | [agents/code-reviewer.md](./agents/code-reviewer.md) |
| **`debugger`** | Specialist | `heavy` | `read-only-default` | Điều tra RCA chuẩn SRE: bằng chứng trước, 2–3 giả thuyết cạnh tranh, chuỗi loại trừ, timeline correlation | [agents/debugger.md](./agents/debugger.md) |
| **`verifier`** | Independent Checker | `heavy` | `strict-read-only` | Độc lập tuyệt đối với producer; đọc thẳng nguồn gốc, neo theo `Case ID` (không dùng số dòng), cấp `PASS`/`PARTIAL`/`FAIL` | [agents/verifier.md](./agents/verifier.md) |
| **`reporter`** | Communicator | `light` | `read-only-plus-draft` | Trình bày đủ `D/N`, `A/N`, `V/N`, `VA/A`; đặt lỗi/rủi ro/ca chưa verify lên Màn hình 1; chỉ soạn draft | [agents/reporter.md](./agents/reporter.md) |
| **`debriefer`** | Curator | `standard` | `read-only-plus-proposal` | Đúc kết Stage 07: draft `HISTORY.md`, đề xuất `KNOWLEDGE.md` (đủ `source`, `reverify`, `expiry`), đề xuất cải tiến skill | [agents/debriefer.md](./agents/debriefer.md) |
| **`brainstormer`** | Advisor | `heavy` | `strict-read-only` | Phản biện giả định ngầm, đề xuất 2–3 phương án định lượng, phân tích hệ quả bậc hai & dự báo rủi ro Go/No-Go | [agents/brainstormer.md](./agents/brainstormer.md) |

### 2.2. Toàn bộ 10 Modular QA Skills (`./skills/`)

| # | Skill | Primary Consumers | Mục đích & Phạm vi | Skill Spec |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **`run-ticket`** | `chief`, `tester` | Điều phối trọn vẹn vòng đời ticket qua 7 giai đoạn & quản lý trạng thái `DRAFT → IN_REVIEW → APPROVED / STALE` | [skills/run-ticket/SKILL.md](./skills/run-ticket/SKILL.md) |
| 2 | **`spec-refinement`** | `tester`, `verifier`, `brainstormer` | Phân rã PRD/Spec, đối chiếu code, tách nhãn `CONFIRMED` / `INFERRED` / `OPEN QUESTION` | [skills/spec-refinement/SKILL.md](./skills/spec-refinement/SKILL.md) |
| 3 | **`test-case-design`** | `tester`, `code-tester`, `verifier`, `brainstormer` | Thiết kế kịch bản theo kỹ thuật ISTQB (EP, BVA, Decision Table, State Transition) & khóa `D/N` | [skills/test-case-design/SKILL.md](./skills/test-case-design/SKILL.md) |
| 4 | **`api-testing`** | `tester`, `code-tester`, `debugger`, `verifier` | Kiểm thử contract REST/GraphQL, schema, auth/RBAC, idempotency, rate limit & negative payloads | [skills/api-testing/SKILL.md](./skills/api-testing/SKILL.md) |
| 5 | **`db-testing`** | `tester`, `code-tester`, `debugger`, `verifier` | Xác minh toàn vẹn dữ liệu tầng DB, transaction/locking, làm tròn tiền tệ & truy vấn an toàn theo Allowlist | [skills/db-testing/SKILL.md](./skills/db-testing/SKILL.md) |
| 6 | **`web-e2e-testing`** | `code-tester`, `tester` | Tự động hóa trình duyệt bằng Playwright (semantic locators, web-first assertions, trace capture, zero sleep) | [skills/web-e2e-testing/SKILL.md](./skills/web-e2e-testing/SKILL.md) |
| 7 | **`pr-review-qa`** | `code-reviewer` | Quy trình Two-Pass Adversarial PR Review săn race conditions, trust boundaries & phantom tests | [skills/pr-review-qa/SKILL.md](./skills/pr-review-qa/SKILL.md) |
| 8 | **`root-cause-debug`** | `debugger` | Điều tra sự cố SRE theo dòng thời gian & 2–3 giả thuyết cạnh tranh có phép thử loại trừ | [skills/root-cause-debug/SKILL.md](./skills/root-cause-debug/SKILL.md) |
| 9 | **`test-reporting`** | `reporter` | Soạn báo cáo trung thực `D/N`, `A/N`, `V/N`, `VA/A` theo đối tượng đọc với cấu trúc Screen-1 Risk-First | [skills/test-reporting/SKILL.md](./skills/test-reporting/SKILL.md) |
| 10 | **`knowledge-debrief`** | `debriefer` | Đúc kết bài học sau ticket, phân tách `KNOWLEDGE.md` (có hạn) với `RULES.md` (vĩnh viễn) | [skills/knowledge-debrief/SKILL.md](./skills/knowledge-debrief/SKILL.md) |

---

## 3. Tách biệt Kit và Project Workspace (Kit vs Workspace Separation)

Một lỗi kiến trúc phổ biến nhất khi xây dựng hệ thống AI Agent cho QA là **lưu lẫn URL staging, tài khoản test, quy tắc riêng của dự án và nhật ký ticket vào ngay bên trong repo chứa Skills/Agents**.

```text
[REPO 1: QA Agent Kit — Public / Shared Across All Teams]
02-qa-skills-and-agents/
├── RULES.md                    # Hiến pháp chung 11 điều khoản
├── config/agent-routing.json   # Cấu hình định tuyến 9 agents & 7 stages
├── agents/*.md                 # 9 bản mô tả vai trò (charters)
├── skills/*/SKILL.md           # 10 kỹ năng chuyên môn hóa tái sử dụng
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
        └── tickets/MS-204/     # Hồ sơ 01-*.md đến 07-*.md
```

### Tại sao bắt buộc phải tách rời?

1. **Bảo mật & Chống rò rỉ (Zero Leakage)**: Bộ Kit có thể chia sẻ giữa nhiều team hoặc công khai trên GitHub mà tuyệt đối không lo lộ tên dự án nội bộ, endpoint, schema hay lịch sử lỗi nhạy cảm.
2. **Nâng cấp Kit độc lập (Clean Upgrades)**: Khi cải tiến skill `pr-review-qa` hay `test-case-design`, toàn bộ các dự án dùng Kit đều hưởng lợi ngay mà không gây merge conflict với `HISTORY.md` hay `KNOWLEDGE.md` của riêng từng sản phẩm.
3. **Chống nhiễm chéo ngữ cảnh (Zero Context Contamination)**: Khi QA làm song song hai dự án (`MiniShop` và `Wallet ABC`), `INDEX.md` định tuyến cứng vào đúng thư mục dự án, ngăn tri thức của dự án A làm sai lệch suy luận ở dự án B.

Bắt đầu khởi tạo workspace mới bằng cách sao chép toàn bộ thư mục [workspace-template/](./workspace-template/):
- [INDEX.md](./workspace-template/INDEX.md) · [CONTEXT.md](./workspace-template/CONTEXT.md) · [RULES.md](./workspace-template/RULES.md) · [KNOWLEDGE.md](./workspace-template/KNOWLEDGE.md) · [DATA.md](./workspace-template/DATA.md) · [HISTORY.md](./workspace-template/HISTORY.md) · [OPEN-QUESTIONS.md](./workspace-template/OPEN-QUESTIONS.md) · [ticket-stages-01-to-07.md](./workspace-template/ticket-stages-01-to-07.md)

---

## 4. Hướng dẫn Cài đặt & Sử dụng Đa công cụ (Cross-Tool Setup)

Bộ Kit được thiết kế chuẩn Markdown + YAML frontmatter + JSON routing để chạy mượt mà trên cả 3 hệ sinh thái AI Coding Agent hàng đầu hiện nay:

### 4.1. Claude Code

```bash
# 1. Sao chép (hoặc symlink) agents và skills vào thư mục .claude/ của dự án hoặc global (~/.claude/)
mkdir -p .claude/agents .claude/skills
cp -R 02-qa-skills-and-agents/agents/* .claude/agents/
cp -R 02-qa-skills-and-agents/skills/* .claude/skills/

# 2. Tham chiếu RULES.md trong file CLAUDE.md ở gốc repo/workspace
cat <<'EOF' >> CLAUDE.md

## QA Agent Kit Operating Rules
- Đọc và tuân thủ toàn bộ quy tắc tại: `02-qa-skills-and-agents/RULES.md`
- Định tuyến agent và stage theo: `02-qa-skills-and-agents/config/agent-routing.json`
- Đường dẫn QA Workspace của dự án: `<path-to-your-qa-workspace>/INDEX.md`
EOF
```

- **Cách gọi nhanh**: Yêu cầu `chief` khởi động ticket (ví dụ: *"Act as `chief`, run `MS-204` from Stage 01 using our QA workspace"*). Claude Code tự nạp định nghĩa subagent trong `.claude/agents/` và kỹ năng tương ứng trong `.claude/skills/`.

### 4.2. OpenAI Codex

```bash
# 1. Cài đặt skills vào .codex/skills/
mkdir -p .codex/skills
cp -R 02-qa-skills-and-agents/skills/* .codex/skills/

# 2. Nhúng RULES.md và bản đồ agent vào AGENTS.md ở gốc repo
cat <<'EOF' >> AGENTS.md

## QA Agent Kit Constitution
- Follow all 11 sections in `02-qa-skills-and-agents/RULES.md`.
- Enforce routing, model tiers, and single-writer locks from `02-qa-skills-and-agents/config/agent-routing.json`.
- Load agent charters from `02-qa-skills-and-agents/agents/<agent>.md` before executing any stage.
- Project workspace router: `<path-to-your-qa-workspace>/INDEX.md`.
EOF
```

- **Cách gọi nhanh**: Khởi chạy phiên Codex với lệnh gọi skill tường minh (`$run-ticket`, `$spec-refinement`, `$pr-review-qa`) và chỉ định tách phiên độc lập khi chuyển từ Producer (`tester` / `code-tester`) sang Independent Checker (`verifier`).

### 4.3. Google Antigravity

```bash
# 1. Cài đặt skills vào .agents/skills/
mkdir -p .agents/skills
cp -R 02-qa-skills-and-agents/skills/* .agents/skills/

# 2. Khai báo hiến pháp vận hành trong GEMINI.md
cat <<'EOF' >> GEMINI.md

## QA Agent Kit Operating Rules
- Follow `02-qa-skills-and-agents/RULES.md` and `02-qa-skills-and-agents/config/agent-routing.json`.
- Use `define_subagent` / `invoke_subagent` to instantiate separate personas from `02-qa-skills-and-agents/agents/*.md` so producers never verify their own work.
- Project workspace router: `<path-to-your-qa-workspace>/INDEX.md`.
EOF
```

- **Cách vận hành Subagent độc lập**: Agent điều phối (`chief`) dùng `define_subagent` nạp đúng charter trong `agents/tester.md`, `agents/code-reviewer.md`, `agents/verifier.md`, rồi dùng `invoke_subagent` gọi từng vai trò với ngữ cảnh độc lập — đảm bảo `verifier` không bị nhiễm thiên kiến từ phiên làm việc của `tester`.

---

## 5. Battle-Tested Lessons Built Into This Kit (10 Bài học Thực chiến hóa thành Luật cứng)

Mọi quy tắc trong bộ Kit này không sinh ra từ lý thuyết suông — chúng đều bắt nguồn từ những sự cố thực tế trong quá trình dùng AI làm QA và đã được "bê tông hóa" thành rào chắn kỹ thuật:

| # | Sự cố / Cái bẫy thực tế (Real-World Failure Mode) | Rào chắn bắt buộc được tích hợp trong Kit | Điều khoản áp dụng |
| :---: | :--- | :--- | :--- |
| **1** | **Model tầng nhẹ (`light`) tự ý gọi external connector / chạy lệnh ngoài phạm vi** gây tác dụng phụ không mong muốn | Tầng `light` chỉ được gán cho `reporter` với quyền `read-only-plus-draft`; tước toàn bộ quyền shell, DB và external connector | [RULES.md §4 & §8](./RULES.md), [agents/reporter.md](./agents/reporter.md) |
| **2** | **Verifier đối chiếu theo số dòng (Line-Number Drift)**: chỉ cần sửa vài dòng ở đầu file là toàn bộ tham chiếu kiểm chứng bị lệch | Cấm dùng số dòng trần; `verifier` & `code-reviewer` bắt buộc neo theo `Case ID`, tên hàm, `record_id`, `build_sha` hoặc trích dẫn gốc | [RULES.md §7](./RULES.md), [agents/verifier.md](./agents/verifier.md) |
| **3** | **Tranh chấp cấu hình dùng chung (Shared Config Race Condition)**: QA bật cờ tính năng trên `staging` rồi quên khôi phục, làm vỡ môi trường của cả team Dev | Áp dụng quy trình 5 bước **Precheck → Snapshot → Time-Box → Restore → Re-read** có xác minh lại từ API/DB | [RULES.md §6](./RULES.md), [workspace-template/RULES.md](./workspace-template/RULES.md) |
| **4** | **Dọn dữ liệu quá sớm làm tiêu hủy bằng chứng (Cleanup Before Verification)**: teardown xóa mất bản ghi DB trước khi `verifier` kịp kiểm tra độc lập | Khóa cứng thứ tự bất biến **Execute → Capture Evidence → Independent Verify → Cleanup**; mất bằng chứng → hạ thành `UNVERIFIED` | [RULES.md §7](./RULES.md), [workspace-template/DATA.md](./workspace-template/DATA.md) |
| **5** | **Assertion giả xanh (Fake-Green & Phantom Tests)**: AI viết test mock luôn chính hàm đang test hoặc `expect(res).toBeDefined()` khiến CI xanh dù logic sai | Bắt buộc `code-reviewer` săn phantom tests ở Pass 2 và `verifier` kiểm toán assertion trên mã test thật | [agents/code-reviewer.md](./agents/code-reviewer.md), [agents/code-tester.md](./agents/code-tester.md) |
| **6** | **Tự làm tự chấm (Self-Verification Hallucination Loop)**: cùng 1 phiên agent viết test, chạy thiếu ca rồi tự tổng kết "tất cả đều pass" | Tách cứng **Producer** (`tester`/`code-tester`) với **Independent Checker** (`verifier`) ở hai ngữ cảnh riêng; `canVerifyOwnWork: false` | [RULES.md §1](./RULES.md), [config/agent-routing.json](./config/agent-routing.json) |
| **7** | **Báo cáo "100% Passed" che giấu phạm vi chưa chạy**: chạy 12/18 ca và cả 12 đều pass, báo cáo ghi "100% pass" làm PM tưởng đã test hết | Bắt buộc hiển thị đồng thời bộ 4 chỉ số **`D/N`, `A/N`, `V/N`, `VA/A`** và đẩy toàn bộ ca `FAIL`/`UNVERIFIED` lên Màn hình 1 | [RULES.md §11](./RULES.md), [agents/reporter.md](./agents/reporter.md) |
| **8** | **Tri thức lỗi thời gây đầu độc thiết kế test (Stale Knowledge Poisoning)**: bám theo ghi chú cũ 6 tháng trước khi hệ thống đã đổi giới hạn/cron | Mọi mục trong `KNOWLEDGE.md` bắt buộc có `Source`, `Re-verify Method`, `Expiry`; quá hạn tự chuyển `EXPIRED`, cấm tin mặc định | [RULES.md §9](./RULES.md), [workspace-template/KNOWLEDGE.md](./workspace-template/KNOWLEDGE.md) |
| **9** | **Biến giả định chưa chốt thành yêu cầu chính thức**: spec mơ hồ nhưng AI tự suy diễn Expected Result rồi báo bug giả hoặc bỏ sót rủi ro thật | Bắt buộc gắn nhãn `CONFIRMED` / `INFERRED` / `OPEN QUESTION`; mọi điểm mơ hồ đẩy vào `OPEN-QUESTIONS.md` có Owner & hạn chốt | [RULES.md §10](./RULES.md), [workspace-template/OPEN-QUESTIONS.md](./workspace-template/OPEN-QUESTIONS.md) |
| **10** | **Ghi đè lẫn nhau trên file tài liệu stage (Dual-Writer Conflict)**: hai agent cùng sửa một file markdown làm mất dấu vết review và trạng thái duyệt | Áp dụng **Single-Writer Lock** theo `config/agent-routing.json` và vòng đời trạng thái `DRAFT → IN_REVIEW → APPROVED / STALE` | [RULES.md §8](./RULES.md), [workspace-template/ticket-stages-01-to-07.md](./workspace-template/ticket-stages-01-to-07.md) |
