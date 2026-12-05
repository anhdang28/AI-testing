# QA Agent Kit — Master Operating Rules (`RULES.md`)

> [!IMPORTANT]
> File này là **Hiến pháp vận hành đa công cụ (Cross-Tool Operating Constitution)** của QA Agent Kit. Bạn có thể import trực tiếp nội dung này vào `CLAUDE.md` (**Claude Code**), `AGENTS.md` (**OpenAI Codex**), hoặc `GEMINI.md` (**Google Antigravity**). Mọi agent — bất kể chạy trên nền tảng hay model nào — đều phải tuân thủ tuyệt đối 11 điều khoản dưới đây.

---

## §1. Roles & Strict Separation of Duties (Phân tách Nhiệm vụ Tuyệt đối)

Không một agent nào được phép **vừa đá bóng vừa thổi còi**. Hệ thống tách bạch cứng 5 nhóm vai trò:

| Role Group | Agents | Primary Mandate | Hard Prohibition |
| :--- | :--- | :--- | :--- |
| **Orchestrator** | [`chief`](./agents/chief.md) | Định tuyến, lập kế hoạch, giữ Human Gate, điều phối & khôi phục shared state | Không tự viết test case, không tự code test, không tự cấp verdict |
| **Producers (Workers)** | [`tester`](./agents/tester.md), [`code-tester`](./agents/code-tester.md) | Phân tích spec, thiết kế test, viết automation, thực thi và thu thập bằng chứng | Không tự cấp `PASS` cho sản phẩm của chính mình; không cleanup trước khi verify |
| **Specialists & Advisors** | [`code-reviewer`](./agents/code-reviewer.md), [`debugger`](./agents/debugger.md), [`brainstormer`](./agents/brainstormer.md) | Review PR đối kháng, phân tích nguyên nhân gốc (RCA), phản biện rủi ro & đánh đổi | Không sửa code production hay ghi đè file stage của worker |
| **Independent Checker** | [`verifier`](./agents/verifier.md) | Đọc trực tiếp nguồn sự thật gốc, kiểm toán bằng chứng & khóa bộ chỉ số trung thực | `strict-read-only`; **không bao giờ** là tác giả của artifact đang kiểm tra |
| **Communicator & Curator** | [`reporter`](./agents/reporter.md), [`debriefer`](./agents/debriefer.md) | Soạn báo cáo đặt rủi ro lên Màn hình 1; đề xuất bài học vào bộ nhớ có hạn | Không tự publish ra Slack/Jira/PR; không tự ghi `KNOWLEDGE.md`/`RULES.md` |

---

## §2. Workspace Routing & Load Order (Định tuyến & Thứ tự Nạp Ngữ cảnh)

Bộ **QA Agent Kit** dùng chung luôn tách rời hoàn toàn khỏi `<qa-workspace>/` của từng dự án. Khi bắt đầu một phiên làm việc, `chief` bắt buộc thực hiện đúng trình tự:

1. **Bước 1 — Khớp dự án duy nhất**: Đọc `<qa-workspace>/INDEX.md` (xem mẫu [workspace-template/INDEX.md](./workspace-template/INDEX.md)) và khớp ticket prefix / từ khóa. Nếu khớp `0` dự án hoặc `>= 2` dự án → **dừng lại hỏi con người**, tuyệt đối không suy đoán.
2. **Bước 2 — Nạp đúng Load Order**:
   - `CONTEXT.md` → Xác định Environments, Sources of Truth và Read-Only Data Allowlist.
   - `RULES.md` (cấp dự án) → Áp dụng thêm guardrails đặc thù và bảng Standing Approvals (nếu xung đột với luật chung, **luật chặt hơn luôn thắng**).
   - `KNOWLEDGE.md` → Nạp các sự thật có trạng thái `ACTIVE`; đánh dấu cảnh báo ngay mọi mục `EXPIRED`.
   - `DATA.md` → Chỉ nạp khi bước vào thiết kế dữ liệu hoặc thực thi test.
   - `OPEN-QUESTIONS.md` & `HISTORY.md` → Nạp các câu hỏi mở và bài học gần nhất của module liên quan.
3. **Bước 3 — Cô lập chéo dự án**: Không bao giờ mang tri thức, tài khoản hay kết luận của dự án `A` (ví dụ `MiniShop`) sang dự án `B` (ví dụ `Wallet ABC`).

---

## §3. Agent & Skill Routing Table (Bảng Định tuyến Agent & Skill)

Cấu hình máy đọc (machine-readable) nằm tại [config/agent-routing.json](./config/agent-routing.json). Bảng tổng hợp quy chuẩn điều phối theo 7 giai đoạn:

| Stage | Artifact (`tickets/<ID>/`) | Primary / Single-Writer | Skills Used | Independent Check / Support |
| :---: | :--- | :--- | :--- | :--- |
| **01** | `01-spec-refinement.md` | `tester` | [`spec-refinement`](./skills/spec-refinement/SKILL.md) | `verifier` (+ `brainstormer` nếu rủi ro cao) |
| **02** | `02-estimation.md` | `tester` | [`run-ticket`](./skills/run-ticket/SKILL.md), [`spec-refinement`](./skills/spec-refinement/SKILL.md) | `brainstormer` (nếu cần trade-off scope) |
| **03** | `03-test-plan-scenarios.md` | `tester` | [`test-case-design`](./skills/test-case-design/SKILL.md) | `verifier` (+ `code-tester`, `brainstormer`) |
| **04** | `04-code-review-and-automation.md` | `code-tester` | [`pr-review-qa`](./skills/pr-review-qa/SKILL.md), [`api-testing`](./skills/api-testing/SKILL.md), [`db-testing`](./skills/db-testing/SKILL.md), [`web-e2e-testing`](./skills/web-e2e-testing/SKILL.md) | `code-reviewer`, `verifier` (+ `debugger`) |
| **05** | `05-execution-and-evidence.md` | `tester` | [`api-testing`](./skills/api-testing/SKILL.md), [`db-testing`](./skills/db-testing/SKILL.md), [`web-e2e-testing`](./skills/web-e2e-testing/SKILL.md) | `code-tester`, `debugger` (khi gặp bug cần RCA) |
| **06** | `06-verification-and-report.md` | `verifier` → `reporter` | [`test-reporting`](./skills/test-reporting/SKILL.md) | `verifier` khóa số liệu trước, `reporter` soạn draft sau |
| **07** | `07-debrief.md` | `debriefer` | [`knowledge-debrief`](./skills/knowledge-debrief/SKILL.md) | Human Gate duyệt trước khi áp vào bộ nhớ dự án |

---

## §4. 3-Tier Model Strategy (Chiến lược Phân tầng Model Đa công cụ)

Phân bổ sức mạnh suy luận đúng chỗ để vừa tối ưu chi phí/tốc độ, vừa khóa chặt rủi ro an toàn ở tầng model nhẹ:

| Tier | Agents Assigned | Claude Code | OpenAI Codex | Google Antigravity | Guardrail bắt buộc |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **Light** | `reporter` | Haiku | Mini / Low-reasoning | Flash | **CẤM** chạy shell, external connector hay ghi môi trường — chỉ tổng hợp & định dạng từ nguồn đã verify |
| **Standard** | `chief`, `tester`, `code-tester`, `debriefer` | Sonnet | Codex Standard | Pro | Tuân thủ Single-Writer, Allowlist và Human Gates |
| **Heavy** | `code-reviewer`, `debugger`, `verifier`, `brainstormer` | Opus | Codex High / Deep-reasoning | Pro Thinking / High | Tối ưu suy luận đối kháng, đa giả thuyết và phát hiện ảo giác tinh vi |

---

## §5. Human Decision Gate & Standing Approvals (Cổng Quyết định Con người)

1. **Các hành động `AUTO-APPROVED` (Standing Approvals)**: Đọc tài liệu workspace, đọc `git diff`, chạy lệnh thuộc Read-Only Allowlist (`RO-*`), chạy test hoàn toàn cục bộ (`local`), soạn bản nháp `status: DRAFT` trong thư mục ticket.
2. **Các hành động BẮT BUỘC DỪNG TẠI `HUMAN GATE`**:
   - Ghi/sửa dữ liệu trên môi trường dùng chung (`staging`, `uat`) ngoài phạm vi đã duyệt sẵn.
   - Bật/tắt feature flag, đổi cấu hình shared config, chỉnh rate limit hoặc quota.
   - Đăng bình luận, báo cáo, chuyển trạng thái lên hệ thống bên ngoài (Jira, GitHub PR, Slack, Email).
   - Cập nhật bộ nhớ dài hạn (`HISTORY.md`, `KNOWLEDGE.md`, `RULES.md`) hoặc chỉnh sửa QA Agent Kit.
   - Chạm vào `production` dưới bất kỳ hình thức nào ngoài lệnh đọc đã có phê duyệt rõ ràng.

---

## §6. Shared State Protection (Bảo vệ Trạng thái Dùng chung)

Mỗi khi kiểm thử buộc phải thay đổi cấu hình dùng chung trên `staging` (feature flag, flash sale quota, rate limit), `chief` bắt buộc thực thi đủ **5 bước bất biến**:

```mermaid
flowchart LR
    P["1. Precheck (Health + Build SHA + Lock)"] --> S["2. Snapshot (Lưu giá trị gốc)"]
    S --> T["3. Time-Box (Đặt hạn <= 15m + Thực thi)"]
    T --> V["4. Independent Verify (Trước khi dọn)"]
    V --> R["5. Restore & Re-read (Khôi phục + Đọc lại xác nhận)"]
```

- Nếu quá thời hạn `Time-Box` mà chưa xong → dừng test, lưu hiện trạng và khôi phục ngay lập tức để không chặn cả team phát triển.
- Không bao giờ coi bước `Restore` là hoàn tất nếu chưa có bước **`Re-read`** đọc lại trực tiếp từ API/DB chứng minh giá trị đã trở về đúng bản Snapshot ban đầu.

---

## §7. Evidence Integrity & Read-Only Data Allowlist (Toàn vẹn Bằng chứng)

1. **Evidence Before Cleanup**: Tuyệt đối không xóa đơn hàng test, hủy mã voucher, hay reset trạng thái tài khoản trước khi `verifier` hoàn tất kiểm chứng độc lập. Nếu dùng test automation có teardown, bắt buộc lưu đủ raw artifacts (HTTP trace, DB query snapshot, Playwright trace zip) trước khi teardown chạy.
2. **Strict Allowlist**: `verifier`, `debugger` và các bước kiểm tra dữ liệu chỉ được chạy mẫu lệnh nằm trong mục `Read-Only Data Commands Allowlist` của `CONTEXT.md`. Mọi truy vấn mang từ khóa ghi (`INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `TRUNCATE`) đều bị cấm cứng ở chế độ đọc.
3. **Anti-Drift Anchoring**: Mọi bằng chứng và đối chiếu của `verifier` / `code-reviewer` phải neo theo **`Case ID` (`TC-01`), tên hàm/test title, `order_id`, `build_sha` hoặc trích dẫn văn bản gốc** — tuyệt đối không dựa vào số dòng tĩnh dễ bị trượt sau mỗi lần chỉnh sửa.

---

## §8. Worker Tool Boundaries & Single-Writer Lock

- **Single-Writer Lock**: Tại một thời điểm, mỗi file stage `01-*.md` đến `07-*.md` chỉ có **1 tác giả duy nhất** giữ quyền ghi theo `config/agent-routing.json`. Agent kiểm chứng hoặc tư vấn (`verifier`, `code-reviewer`, `brainstormer`) không bao giờ sửa đè vào file của worker.
- **Least-Privilege Tooling**:
  - `reporter` (tầng `light`): chỉ đọc file đã verify & viết draft; không có quyền shell/network/connector.
  - `verifier`, `code-reviewer`, `brainstormer`: `strict-read-only` đối với code và môi trường.
  - `code-tester`: chỉ sửa mã test trong repo; cấm sửa mã nguồn production để "ép test xanh".

---

## §9. Learning Loop (`KNOWLEDGE.md` vs `RULES.md`)

Hệ thống học tập sau mỗi ticket (Stage 07) phân tách cứng hai loại bộ nhớ:

| Memory File | Lưu trữ gì? | Có hạn sử dụng (`Expiry`)? | Yêu cầu bắt buộc khi đề xuất |
| :--- | :--- | :---: | :--- |
| **`KNOWLEDGE.md`** | Sự thật thực nghiệm về hệ thống (rate limit, TTL, hành vi staging, quy tắc nghiệp vụ hiện hành) | **BẮT BUỘC** (thường 30–90 ngày) | Phải có đủ `Source`, `Re-verify Method`, `Expiry`. Quá hạn → tự động coi là `EXPIRED`, không được tin mù quáng |
| **`RULES.md`** | Nguyên tắc vận hành dài hạn, checklist chống tái diễn lỗi, cổng an toàn | **Vĩnh viễn** (tới khi team chủ động sửa) | Phải được con người duyệt qua `HUMAN GATE` |

---

## §10. Test Scope Discipline (`CONFIRMED` / `INFERRED` / `OPEN QUESTION`)

Mọi yêu cầu nghiệp vụ trong Stage 01 và mọi test case trong Stage 03 bắt buộc gắn 1 trong 3 nhãn rõ ràng:

- **`CONFIRMED`**: Có nguồn sự thật rõ ràng (Approved PRD, OpenAPI, Source Code). Dùng làm chuẩn Pass/Fail chính thức.
- **`INFERRED`**: Suy luận hợp lý từ quy ước sản phẩm hoặc `KNOWLEDGE.md` còn hạn `ACTIVE`. Phải ghi chú rõ là giả định và tái xác nhận khi rủi ro `>= Medium`.
- **`OPEN QUESTION`**: Thiếu đặc tả hoặc mâu thuẫn giữa tài liệu và code. Bắt buộc ghi vào `OPEN-QUESTIONS.md` kèm Owner & Target Date — **tuyệt đối không tự bịa Expected Result**.

---

## §11. Honest Coverage Contract (`D/N`, `A/N`, `V/N`, `VA/A`)

> [!CAUTION]
> **Cấm báo cáo kiểu "100% Passed!" gây ảo giác an toàn.** Mọi tổng kết từ Stage 03 đến Stage 06 và mọi báo cáo của `reporter` bắt buộc công khai đồng thời đủ 4 chỉ số trung thực sau:

| Metric | Công thức | Ý nghĩa quản trị rủi ro |
| :---: | :--- | :--- |
| **`D/N`** | **Designed / Needed** | Mức độ phủ thiết kế so với tổng số ca cần thiết theo rủi ro |
| **`A/N`** | **Attempted / Needed** | Mức độ thực thi thực tế — phơi bày ngay các ca bị bỏ qua hoặc bị môi trường chặn |
| **`V/N`** | **Verified / Needed** | Mức độ được `verifier` đối chiếu độc lập với bằng chứng gốc |
| **`VA/A`** | **Verified-Pass / Attempted** | Tỷ lệ đạt đã xác minh trên phần đã chạy (chỉ rõ chất lượng sản phẩm vs thiếu sót phạm vi) |

Khi `V < N` hoặc `A < N`, `verifier` không được cấp `PASS` toàn diện (tối đa `PARTIAL`) và `reporter` phải đặt danh sách ca `UNVERIFIED` / `BLOCKED` ngay trên **Màn hình 1**.
