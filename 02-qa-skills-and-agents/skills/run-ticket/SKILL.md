---
name: run-ticket
description: Orchestrates an end-to-end 7-stage ticket QA lifecycle from intake and spec refinement through test design, batched human approval, execution with independent verification, honest reporting, and post-ticket debrief. Use when a user provides a ticket, user story, pull request, or feature request requiring structured, resumable QA execution.
---

# Run Ticket — 7-Stage QA Orchestration

Skill này điều phối toàn bộ vòng đời kiểm thử cho một ticket từ lúc tiếp nhận yêu cầu đến khi tổng kết bài học, đảm bảo tính **resumable** (tiếp tục được khi gián đoạn), **traceable** (truy vết đầy đủ) và **independent verification** (xác minh độc lập trước khi dọn dữ liệu).

## Workflow Overview

```mermaid
flowchart LR
    S1["01-intake"] --> S2["02-spec-refinement"]
    S2 --> S3["03-test-design"]
    S3 --> S4["04-human-gate"]
    S4 -->|"Approved"| S5["05-execution-and-verify"]
    S4 -->|"Changes Requested"| S2
    S5 --> S6["06-reporting"]
    S6 --> S7["07-debrief"]
    S1 -.-> R["RUN.md (State Ledger)"]
    S5 -.-> R
    S7 -.-> R
```

## Input & Output Contract

| Thành phần | Mô tả |
| :--- | :--- |
| **Inputs** | Ticket ID/URL, mô tả yêu cầu (PRD/AC/Figma/OpenAPI), PR diff (nếu có), môi trường test mục tiêu (`staging` / `qa`). |
| **State Ledger** | `runs/<ticket-id>/RUN.md` — nguồn sự thật duy nhất lưu stage hiện tại, giả định đã chốt, link artifact, quyết định của con người và verdict cuối cùng. |
| **Stage Artifacts** | `01-intake.md`, `02-spec.md`, `03-test-cases.md`, `05-evidence/` (`evd.jsonl`, traces, SQL outputs), `06-report.md`, `07-debrief-proposal.md`. |

## 7-Stage Execution Playbook

### Stage 01 — `01-intake` (Tiếp nhận & Khởi tạo State)
1. Kiểm tra xem `runs/<ticket-id>/RUN.md` đã tồn tại chưa. Nếu đã có, đọc trạng thái và **resume** từ stage gần nhất chưa hoàn tất.
2. Ghi nhận metadata: `ticket_id`, `scope`, `target_env`, `in_scope_systems` (Web/API/DB), `out_of_scope`, và `available_oracles` (spec, API docs, DB read-only access).
3. Xác nhận ngay nếu thiếu quyền truy cập hoặc thiếu môi trường — gắn trạng thái `BLOCKED` sớm thay vì đoán mò.

### Stage 02 — `02-spec-refinement` (Phân tích Yêu cầu Shift-Left)
- Kích hoạt quy trình trong [`../spec-refinement/SKILL.md`](../spec-refinement/SKILL.md).
- Tách bạch rõ `A. CONFIRMED`, `B. INFERRED`, và `C. OPEN QUESTIONS` kèm `Recommended Default` + `Risk if Wrong`.
- Sinh danh sách **Numbered Testable Statements** (`A1, A2, ...`).

### Stage 03 — `03-test-design` (Thiết kế Test & Ma trận Truy vết)
- Kích hoạt quy trình trong [`../test-case-design/SKILL.md`](../test-case-design/SKILL.md).
- Áp dụng ISTQB techniques, quy tắc chống trùng lặp, gán mức ưu tiên `P1–P3` và `Automation Decision` (`Reuse / Automate / Manual / Deferred`).
- Bảo đảm mọi statement `A1..An` đều có mặt trong Traceability Matrix.

### Stage 04 — `04-human-gate` (Batched Human Decision Gate)
> [!IMPORTANT]
> **Không hỏi lắt nhắt từng câu ở mỗi bước.** Gom toàn bộ câu hỏi mở (`C. OPEN QUESTIONS`), giả định (`B. INFERRED`), phạm vi `P1–P3`, và kế hoạch test data vào **một checkpoint duyệt duy nhất**.

Trình bày gói duyệt ngắn gọn để con người chọn nhanh:
1. Xác nhận hoặc sửa các `Recommended Default` cho Open Questions.
2. Phê duyệt phạm vi kiểm thử và các test case bị `Deferred`.
3. Xác nhận cho phép chạy test trên môi trường mục tiêu (đặc biệt khi có ghi dữ liệu test).

### Stage 05 — `05-execution-and-verify` (Thực thi, Xác minh Độc lập & Dọn dẹp)
Chọn skill chuyên biệt theo tầng hệ thống (có thể kết hợp nhiều tầng cho cùng một ticket):
- **API & Webhooks**: [`../api-testing/SKILL.md`](../api-testing/SKILL.md)
- **Database & Ledger**: [`../db-testing/SKILL.md`](../db-testing/SKILL.md)
- **Web UI / E2E**: [`../web-e2e-testing/SKILL.md`](../web-e2e-testing/SKILL.md)
- **Code/PR Review (nếu kèm PR)**: [`../pr-review-qa/SKILL.md`](../pr-review-qa/SKILL.md)
- **Khi gặp lỗi / flaky**: [`../root-cause-debug/SKILL.md`](../root-cause-debug/SKILL.md)

> [!CAUTION]
> **Verify-First, Cleanup-After Rule:** Tuyệt đối không xóa test data trước khi hoàn tất bước **Independent Verification** (kiểm chứng qua oracle độc lập như GET API hoặc read-only SQL) và lưu bằng chứng vào `05-evidence/`. Thứ tự bắt buộc: `Execute -> Independent Verify -> Persist Evidence -> Cleanup`.

### Stage 06 — `06-reporting` (Báo cáo Trung thực)
- Kích hoạt quy trình trong [`../test-reporting/SKILL.md`](../test-reporting/SKILL.md).
- Tách bạch chỉ số Coverage (`D/N`, `A/N`, `V/N`, `VA/A`) khỏi Pass Rate và Flaky Rate.
- Đưa Verdict, Failures, Residual Risks, và Unverified Gaps lên ngay màn hình đầu tiên.

### Stage 07 — `07-debrief` (Vòng lặp Học tập Sau Ticket)
- Kích hoạt quy trình trong [`../knowledge-debrief/SKILL.md`](../knowledge-debrief/SKILL.md).
- Đề xuất cập nhật `KNOWLEDGE.md`, `RULES.md`, `HISTORY.md`, hoặc `Skill Candidate` — chờ Human phê duyệt trước khi ghi đè bộ nhớ dài hạn.

## Verdict Rubric

| Verdict | Tiêu chí bắt buộc | Hành động đề xuất |
| :--- | :--- | :--- |
| **`READY`** | 100% `P1` đã verified độc lập và Pass; không còn bug `Critical/High`; không có rủi ro tồn đọng không chấp nhận được; cleanup hoàn tất. | Trình Human ký release sign-off. |
| **`READY WITH RISKS`** | 100% `P1` Pass, nhưng tồn tại bug `Medium/Low`, mục `P2/P3` bị `Deferred`, hoặc giới hạn môi trường đã được ghi nhận rõ kèm phương án giảm thiểu. | Human quyết định chấp nhận rủi ro hoặc khắc phục trước khi release. |
| **`NOT READY`** | Có ít nhất 1 `P1` Fail, có bug `Critical/High` chưa sửa, có vi phạm bảo mật/toàn vẹn dữ liệu, hoặc bằng chứng xác minh mâu thuẫn với yêu cầu. | Chặn merge/release; chuyển Dev khắc phục và re-verify. |
| **`BLOCKED`** | Thiếu môi trường, thiếu quyền truy cập, phụ thuộc bên thứ 3 chết, hoặc Open Question trọng yếu ở `P1` chưa được chốt. | Nêu rõ blocker và owner cần gỡ bỏ; không chấm Pass giả. |

## Resumable `RUN.md` Template

```markdown
# Ticket Run Ledger: <TICKET-ID>
- **Status:** IN_PROGRESS | BLOCKED | COMPLETED
- **Current Stage:** 05-execution-and-verify
- **Target Env:** staging (MiniShop)
- **Last Updated:** YYYY-MM-DD HH:MM UTC

## Stage Checklist
- [x] 01-intake (`01-intake.md`)
- [x] 02-spec-refinement (`02-spec.md`)
- [x] 03-test-design (`03-test-cases.md`)
- [x] 04-human-gate (Approved on YYYY-MM-DD)
- [ ] 05-execution-and-verify
- [ ] 06-reporting
- [ ] 07-debrief

## Confirmed Decisions & Assumptions
- Q1: ... -> Approved default: ...

## Current Verdict
- **Verdict:** PENDING
```

## Guardrails & Verification Checklist
- [ ] `RUN.md` được cập nhật sau mỗi stage để có thể resume không mất ngữ cảnh.
- [ ] Mọi câu hỏi mở đã được gom tại Stage 04 và ghi lại quyết định của con người.
- [ ] Toàn bộ test case `P1` đã có bằng chứng kiểm chứng độc lập trước khi dọn dữ liệu.
- [ ] Verdict khớp chặt chẽ với Verdict Rubric (không nâng cấp từ `BLOCKED`/`NOT READY` lên `READY` bằng suy đoán).
- [ ] Không bao giờ tự tuyên bố release mà không có Human sign-off.
