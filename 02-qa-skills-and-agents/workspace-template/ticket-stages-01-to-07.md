# 7-Stage Ticket Pipeline Blueprint (`ticket-stages-01-to-07.md`)

> [!NOTE]
> Mỗi ticket QA trong `<qa-workspace>/projects/<project>/tickets/<TICKET-ID>/` đi qua tối đa **7 giai đoạn chuẩn hóa** (`01` đến `07`). Với ticket nhỏ (low-risk), `chief` có thể bỏ qua có chủ đích một số stage không cần thiết (ví dụ bỏ Stage 02 hoặc Stage 04), nhưng **không bao giờ bỏ qua bước phân tách quyền giữa người làm và người kiểm chứng** ở các thay đổi có rủi ro.

---

## 1. Vòng đời Trạng thái của mỗi Stage Document

Mọi file `01-*.md` đến `07-*.md` đều mang trạng thái rõ ràng trong YAML frontmatter để toàn bộ agent biết tài liệu nào đang soạn, tài liệu nào đã được chốt, và tài liệu nào đã lỗi thời do spec thay đổi.

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Primary Worker khởi tạo
    DRAFT --> IN_REVIEW : Chuyển giao cho Independent Verifier / Human Review
    IN_REVIEW --> DRAFT : Verdict = FAIL / PARTIAL (cần chỉnh sửa)
    IN_REVIEW --> APPROVED : Verdict = PASS & Human Gate đồng ý
    APPROVED --> STALE : Spec / PR / Env thay đổi sau khi đã duyệt
    STALE --> DRAFT : Primary Worker cập nhật theo thay đổi mới
```

| Status | Ý nghĩa | Quy tắc hành động |
| :--- | :--- | :--- |
| `DRAFT` | Đang soạn thảo bởi Single-Writer của stage đó | Không được dùng làm cơ sở ký duyệt release |
| `IN_REVIEW` | Đã hoàn tất bản nháp, đang chờ `verifier` hoặc con người duyệt | Worker tạm dừng chỉnh sửa cho tới khi có phản hồi |
| `APPROVED` | Đã được xác minh độc lập và/hoặc con người phê duyệt | Được dùng làm đầu vào chính thức cho stage kế tiếp |
| `STALE` | Đầu vào thượng nguồn (PRD, code commit, env) đã đổi sau khi chốt | **Phải làm mới** trước khi chạy hoặc báo cáo |

---

## 2. Bản đồ 7 Giai đoạn (Stages 01–07)

| Stage | File Name | Primary Worker (Single Writer) | Optional / Supporting Agents | Independent Check | Human Gate |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **01** | `01-spec-refinement.md` | `tester` | `brainstormer` (risk & edge-case challenge) | `verifier` (đối chiếu với PRD/Code gốc) | Chốt `OPEN QUESTIONS` với PM/Dev |
| **02** | `02-estimation.md` | `tester` | `brainstormer` (trade-off scope vs deadline) | — | Chốt effort & phạm vi ưu tiên |
| **03** | `03-test-plan-scenarios.md` | `tester` | `code-tester` (automation split), `brainstormer` | `verifier` (kiểm tra traceability & coverage gaps) | Duyệt Test Scope (`D/N` baseline) |
| **04** | `04-code-review-and-automation.md` | `code-tester` (automation) / `code-reviewer` (PR audit) | `debugger` (nếu phát hiện flaky/race condition) | `verifier` (chống fake-green assertions) | Duyệt PR & test strategy |
| **05** | `05-execution-and-evidence.md` | `tester` / `code-tester` | `debugger` (khi gặp bug cần RCA) | **Bắt buộc** chuyển sang Stage 06 trước khi cleanup | Duyệt ghi dữ liệu / đổi shared config |
| **06** | `06-verification-and-report.md` | `verifier` (Verdict) → `reporter` (Report) | — | Chính `verifier` là tầng kiểm chứng độc lập | Duyệt trước khi gửi ra Slack/Jira/PR |
| **07** | `07-debrief.md` | `debriefer` | `chief` (tổng hợp quyết định) | Con người duyệt đề xuất tri thức | Duyệt cập nhật `HISTORY.md`, `KNOWLEDGE.md`, `RULES.md` |

---

## 3. Quy tắc Single-Writer Lock

- Tại mỗi thời điểm, mỗi file stage chỉ có **duy nhất 1 Worker giữ quyền ghi (Single-Writer)** theo cột `Primary Worker` ở bảng trên.
- `verifier`, `reporter`, `brainstormer`, và `code-reviewer` **không bao giờ tự ý sửa đè** vào file tài liệu thiết kế hoặc file bằng chứng thực thi của `tester` / `code-tester` — họ chỉ xuất nhận xét, verdict hoặc tài liệu thuộc quyền sở hữu của chính mình.
- Khi `06-verification-and-report.md` gồm 2 phần tách biệt:
  - Phần 1 (`Verification Verdict`) chỉ do `verifier` ghi.
  - Phần 2 (`Stakeholder Report`) chỉ do `reporter` soạn dựa trên số liệu đã verify từ Phần 1.

---

## 4. Mẫu YAML Frontmatter chuẩn cho mọi Stage File

```yaml
---
ticket_id: "MS-204"
project: "minishop"
stage: "03-test-plan-scenarios"
status: "DRAFT" # DRAFT | IN_REVIEW | APPROVED | STALE
owner: "tester"
verified_by: null # verifier (sau khi hoàn tất kiểm chứng)
source_refs:
  - "tracker://MS-204"
  - "repo://minishop-backend@a1b2c3d"
last_updated: "2026-04-05"
---
```

---

## 5. Khế ước Số liệu Coverage Trung thực (Honest Coverage Metrics)

Từ Stage 03 đến Stage 06, mọi tài liệu phải theo dõi nhất quán 4 tỷ số sau (không bao giờ gom chung thành một con số "% test pass" mơ hồ):

| Metric | Định nghĩa | Ví dụ (`MS-204`) | Ý nghĩa chống ảo giác |
| :--- | :--- | :--- | :--- |
| **`D/N`** | **Designed / Needed** — Số ca đã thiết kế trên tổng số ca cần có theo phạm vi rủi ro | `18/18` | Cho thấy còn lỗ hổng thiết kế hay chưa |
| **`A/N`** | **Attempted / Needed** — Số ca đã thực sự chạy trên tổng số ca cần có | `16/18` | Phơi bày số ca bị bỏ qua / bị chặn môi trường (`2` ca chưa chạy) |
| **`V/N`** | **Verified / Needed** — Số ca đã được `verifier` kiểm chứng độc lập bằng chứng gốc | `16/18` | Phân biệt rõ "đã chạy" với "đã xác minh độc lập" |
| **`VA/A`** | **Verified-Pass / Attempted** — Tỷ lệ đạt đã được xác minh trên số ca đã chạy | `16/16` | Chỉ ra chất lượng thực tế của phần đã thực thi |

> [!TIP]
> Nhìn vào `D/N = 18/18`, `A/N = 16/18`, `V/N = 16/18`, `VA/A = 16/16`, bất kỳ PM hay Tech Lead nào cũng thấy ngay: **100% phần đã chạy đều đạt và đã verify độc lập, nhưng vẫn còn 2/18 ca chưa chạy được** — tuyệt đối không tạo cảm giác giả tạo "100% Passed!".
