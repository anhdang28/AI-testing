# 07 — Tối ưu Token, Chiến lược chọn Model & QA AI Best Practices

> **Mục tiêu chương này:** Vận hành AI QA ở quy mô đội nhóm một cách bền vững về chi phí và chất lượng: nắm vững **10 kỹ thuật tiết kiệm Token có số liệu định lượng**, áp dụng **Ma trận chọn Model chuẩn cho 15 tác vụ QA** trên **OpenAI Codex**, **Claude Code** và **Google Antigravity**, và khắc cốt ghi tâm **Top 12 Anti-Patterns** cần tránh tuyệt đối.

---

## 1. Playbook Tối ưu Token: 10 Kỹ thuật ROI cao nhất cho QA

Chi phí AI trong đội QA thường phình to không phải vì QA làm quá nhiều việc, mà vì **lãng phí ngữ cảnh lặp đi lặp lại** (nạp SOP 15 trang ở mọi phiên, dán nguyên file log 20.000 dòng, dùng model đắt nhất cho tác vụ format JSON).

| # | Kỹ thuật tối ưu Token | Cách làm sai (Tốn kém) | Cách làm đúng (Hiệu quả) | Mức tiết kiệm ước tính |
| :-: | --- | --- | --- | :---: |
| **1** | **Progressive Disclosure Skills** | Nhồi toàn bộ SOP kiểm thử 15 trang (~12.000 tokens) vào `CLAUDE.md`/`AGENTS.md` | Chỉ nạp metadata mô tả Skill (~30–50 tokens/skill) lúc khởi động; chỉ đọc nội dung chi tiết khi đúng tác vụ kích hoạt | **70–90% startup tokens** |
| **2** | **Tách `references/` khỏi `SKILL.md`** | Viết chung toàn bộ bảng mã lỗi, ví dụ payload và checklist vào 1 file Skill khổng lồ | Giữ `SKILL.md` ngắn gọn (< 150 dòng quy trình), đẩy bảng tra cứu dài sang `references/*.md` để đọc theo nhu cầu | **40–60% per-skill tokens** |
| **3** | **Diff-Aware Scoping** | Cho AI quét toàn bộ thư mục `src/` và `tests/` cho một thay đổi nhỏ | Chỉ truyền `git diff origin/main...HEAD` + các file caller trực tiếp nằm trong Blast Radius | **60–85% input tokens** |
| **4** | **Read-Only Summaries thay vì Raw Logs** | Copy-paste nguyên 20.000 dòng log Playwright/server vào khung chat | Dùng script lọc cục bộ lấy đúng `failed test name + assertion diff + 30 dòng stack trace cuối` trước khi gửi AI | **80–95% triage tokens** |
| **5** | **Targeted `/compact` đúng lúc** | Để phiên chat kéo dài 60 lượt (gửi lại lịch sử khổng lồ ở mỗi lượt mới) | Chủ động chạy `/compact` kèm focus instructions khi context vượt ~60%, hoặc `/clear` ngay khi sang ticket mới | **50–70% session cost** |
| **6** | **Tiered Model Escalation** | Mở mặc định Heavy Tier (`opus` / `high-reasoning` / `pro`) cho mọi việc từ lớn tới nhỏ | Bắt đầu ở Light/Standard Tier; chỉ nâng lên Heavy Tier khi gặp rủi ro cao hoặc verification thất bại | **45–75% total spend** |
| **7** | **Batching Human Questions** | Hỏi-đáp lắt nhắt 10 lượt liên tiếp (*"thế phí ship thì sao?"* → *"thế hủy đơn thì sao?"*) | Gom toàn bộ `OPEN QUESTIONS` thành 1 bảng đánh số duy nhất và trả lời gộp trong 1 lượt | **30–50% turn overhead** |
| **8** | **Tắt bớt MCP Servers không dùng** | Bật sẵn 12 MCP Server ở mọi phiên làm việc (mỗi server tốn 1k–4k tokens tool schema) | Chỉ kích hoạt 2–3 MCP Server đúng vai trò của phiên hiện tại | **20–40% base context** |
| **9** | **Structured Output Schemas** | Để AI viết bài luận giải thích dài 2.000 từ cho mỗi lần review | Ép trả về Markdown table ngắn gọn hoặc JSON schema cố định (chỉ nêu phát hiện + `file:line`, không văn mẫu xã giao) | **40–60% output tokens** |
| **10** | **Tránh Multi-Agent cho việc nhỏ** | Dùng 4 subagent cho một ticket sửa text validation 10 dòng | Chỉ kích hoạt Multi-Agent khi cần song song hóa diện rộng hoặc tách quyền Verifier cho tính năng rủi ro cao | **60–75% avoided overhead** |

> [!TIP]
> **Context Caching (Prompt Caching):** Khi bạn giữ ổn định phần prefix đầu phiên (`RULES.md`, `CONTEXT.md`, tool definitions) và không thay đổi cấu trúc giữa chừng, phần lớn các nền tảng LLM tự động áp dụng **Prompt Cache** giúp giảm mạnh chi phí đọc lại input token lặp lại. Đừng chèn timestamp động (như `Current time: 14:32:11`) lên đầu system prompt làm vỡ cache!

---

## 2. Chiến lược chọn Model theo tác vụ QA (OpenAI Codex vs Claude Code vs Google Antigravity)

Thay vì phụ thuộc vào số phiên bản model thay đổi liên tục theo quý, hãy quản trị theo **3 Bậc Năng Lực Bền Vững (Durable Capability Tiers)**:

| Bậc năng lực (Tier) | OpenAI Codex | Claude Code | Google Antigravity | Đặc tính sử dụng cho QA |
| --- | --- | --- | --- | --- |
| **Light Tier (Nhanh & Siêu rẻ)** | `mini` (`reasoning_effort: low`) | `haiku` | `flash_lite` (minimal thinking budget) | Định dạng log, phân loại cơ bản, trích xuất bảng từ văn bản sạch, tác vụ lặp lại khối lượng lớn |
| **Standard Tier (Xương sống hàng ngày)** | `standard` (`reasoning_effort: medium`) | `sonnet` | `flash` (standard thinking budget) | 75% công việc QA hằng ngày: thiết kế test case, viết Playwright/API test, chạy diff selection, soạn báo cáo |
| **Heavy Tier (Suy luận sâu & Phản biện)** | `high-reasoning` (`reasoning_effort: high`) | `opus` | `pro` (high thinking budget & Orchestrator) | Phản biện PR rủi ro cao, săn False-Green/Race Condition, debug root-cause đa dịch vụ, quyết định Go/No-Go |

### Quy tắc vàng nâng bậc (Tiered Escalation Rule)

> [!IMPORTANT]
> **"Bắt đầu thấp hơn bản năng 1 bậc; chỉ nâng bậc khi bước kiểm chứng (verification) thất bại hoặc rủi ro thuộc nhóm Critical (Tiền tệ / Bảo mật / Migration)."**

```mermaid
flowchart LR
    Task["Tác vụ QA mới"] --> Risk{"Thuộc nhóm Critical (Money / Security / Migration / Verdict)?"}
    Risk -->|"Có"| Heavy["Heavy Tier (high-reasoning / opus / pro)"]
    Risk -->|"Không"| Routine{"Tác vụ định dạng / trích xuất đơn giản?"}
    Routine -->|"Có"| Light["Light Tier (mini / haiku / flash_lite)"]
    Routine -->|"Không"| Std["Standard Tier (standard / sonnet / flash)"]
    Light --> V1{"Verification đạt chuẩn?"}
    V1 -->|"Đạt"| Done["Hoàn thành với chi phí tối ưu"]
    V1 -->|"Thất bại"| Std
    Std --> V2{"Verification đạt chuẩn?"}
    V2 -->|"Đạt"| Done
    V2 -->|"Thất bại"| Heavy
```

### Ma trận chọn Model cho 15 Tác vụ QA thực tế

| # | Tác vụ QA thực tế | Tier khuyến nghị | OpenAI Codex | Claude Code | Google Antigravity | Ghi chú vận hành |
| :-: | --- | :---: | --- | --- | --- | --- |
| **1** | Định dạng log lỗi, ẩn PII, chuyển đổi CSV/JSON | **Light** | `mini` (`low`) | `haiku` | `flash_lite` | Tốc độ cao, chi phí gần như bằng 0 |
| **2** | Tóm tắt Jira ticket / Slack thread release notes | **Light** | `mini` (`low`) | `haiku` | `flash_lite` | Kết hợp Comms/Tracker MCP Read-Only |
| **3** | Rà soát & làm sạch `KNOWLEDGE.md` (Debrief draft) | **Light → Standard** | `mini` (`medium`) | `haiku` / `sonnet` | `flash_lite` / `flash` | Nâng Standard nếu phải đối chiếu nhiều nguồn |
| **4** | Shift-Left Requirement Review (`CONFIRMED`/`INFERRED`/`OPEN`) | **Standard** | `standard` (`medium`) | `sonnet` | `flash` | Nâng Heavy với PRD tài chính/phân quyền phức tạp |
| **5** | Thiết kế Manual Test Matrix (EP/BVA/DT/ST) | **Standard** | `standard` (`medium`) | `sonnet` | `flash` | Luôn đi kèm quy tắc anti-bloat |
| **6** | Chuyển Manual TC sang Playwright UI / API Code | **Standard** | `standard` (`medium`) | `sonnet` | `flash` | Chạy test thật để xác minh ngay trong sandbox |
| **7** | Thực thi API Test & kiểm tra DB Read-Only cơ bản | **Standard** | `standard` (`medium`) | `sonnet` | `flash` | Ràng buộc SQL Read-Only + `LIMIT` |
| **8** | Diff-Aware Regression Selection (Strategies A–E) | **Standard** | `standard` (`medium`) | `sonnet` | `flash` | Có luật Auto-Escalation cứng cho vùng đỏ |
| **9** | Flaky Test Triage (phân tích JUnit + trace đơn giản) | **Standard** | `standard` (`medium`) | `sonnet` | `flash` | Tách rõ `Passed 1st try` vs `Flaky Retry-Pass` |
| **10** | Soạn bản nháp Test Completion Report đa nguồn | **Standard** | `standard` (`medium`) | `sonnet` | `flash` | QA phải tự đối chiếu lại con số tổng (pagination check) |
| **11** | Audit Migration SQL & Đối soát Sổ cái phức tạp | **Heavy** | `high-reasoning` (`high`) | `opus` | `pro` (high thinking) | Bắt lỗi JOIN fan-out, lock bảng dài, mất dữ liệu rollback |
| **12** | Adversarial PR Review & Săn Phantom/False-Green Tests | **Heavy** | `high-reasoning` (`high`) | `opus` | `pro` (high thinking) | Chạy trong context sạch (Independent Verifier) |
| **13** | Kiểm tra Bảo mật / IDOR / Race Condition / Webhook HMAC | **Heavy** | `high-reasoning` (`high`) | `opus` | `pro` (high thinking) | Đòi hỏi tư duy phản biện đa bước theo chuỗi tấn công |
| **14** | SRE / Root-Cause Debugging lỗi liên dịch vụ (`MiniShop` ↔ `Wallet ABC`) | **Heavy** | `high-reasoning` (`high`) | `opus` | `pro` (high thinking) | Tổng hợp tương quan timestamp, retry, deadlock |
| **15** | Chief Multi-Agent Orchestration & Release Go/No-Go Risk Verdict | **Heavy** | `high-reasoning` (`high`) | `opus` | `pro` (Orchestrator) | Chief dùng Heavy lập kế hoạch; giao Worker dùng Standard/Light |

---

## 3. QA AI Best Practices & Top 12 Anti-Patterns cần tránh tuyệt đối

### 3.1 Năm Best Practices tạo khác biệt của một Staff AI-Augmented QA

1. **Evidence Over Confidence (Bằng chứng hơn lời khẳng định):** Không bao giờ tin câu *"Tôi đã kiểm tra và mọi thứ đều ổn"* của AI. Mọi kết luận PASS/FAIL phải gắn kèm bằng chứng kiểm chứng được (`command output`, `HTTP status + body`, `SQL query result`, `file:line`).
2. **Independent Oracle First:** Xây dựng kỳ vọng kiểm thử từ PRD/Business Rules độc lập trước khi nhìn vào code implementation của Dev.
3. **Human-in-the-Loop ở mọi cổng tác động bên ngoài:** AI được tự do đọc, phân tích, soạn nháp và chạy test trên môi trường cô lập; **con người** luôn là người bấm gửi bug lên Jira, merge PR, sửa Production config và ký Go/No-Go.
4. **Measure Risk Reduced, Not Output Volume:** Đo hiệu quả AI QA bằng **số bug nghiêm trọng bắt được sớm (Shift-Left), thời gian triage giảm, tỷ lệ escaped defects giảm** — không đo bằng *"số dòng test AI sinh ra"*.
5. **Treat Prompts & Skills like Production Code:** Quản lý `SKILL.md` và `RULES.md` trên Git, review bằng PR, và kiểm chứng lại bằng **QA Eval Set** (Chương 05) mỗi khi thay đổi.

### 3.2 Top 12 Anti-Patterns phá hỏng chất lượng AI QA

| # | Anti-Pattern | Biểu hiện nguy hiểm | Biện pháp phòng tránh bắt buộc |
| :-: | --- | --- | --- |
| **1** | **Hallucination Blindness** | AI bịa ra mã lỗi API, tên cột DB hoặc quy tắc nghiệp vụ không có trong spec rồi viết test theo đó | Áp dụng 3 nhãn `CONFIRMED` / `INFERRED` / `OPEN QUESTIONS` (Ch. 01) |
| **2** | **Fake Green Coverage (Phantom Tests)** | Bộ test tăng vọt thêm 200 case nhưng toàn mock đè hàm thật, tautological expect hoặc assertion lỏng | Chạy 2-Pass Adversarial Review & audit Phantom Tests trên mỗi PR (Ch. 01 & 04) |
| **3** | **Tin mù quáng vào số đếm của AI** | AI báo "0 bug High" do API MCP bị giới hạn trang `limit=50`, hoặc cộng nhầm dòng vì JOIN fan-out | Kiểm tra `total` vs `returned`, dùng script đếm deterministic, kiểm tra CTE SQL (Ch. 02 & 03) |
| **4** | **Rò rỉ PII / Secrets / NDA vào Prompt & CI** | Dán token thật, chuỗi kết nối DB Production, hoặc email/CCCD khách hàng thật vào chat/CI AI triage | Chạy Redaction Filter cục bộ trước khi gửi AI; dùng dữ liệu synthetic 100% (Ch. 04) |
| **5** | **Permission Creep (Cấp quyền quá tay)** | Cấp quyền ghi Jira, quyền `UPDATE/DELETE` DB hoặc admin token cho MCP để "đỡ phải bấm xác nhận" | Áp dụng MCP 4 Golden Rules: Read-Only First & Security Boundary = User Boundary (Ch. 02) |
| **6** | **Over-Scoping Single Run** | Giao một phiên AI duy nhất *"đọc hết 50 file, viết test toàn hệ thống, chạy DB và gửi báo cáo"* | Chia pha rõ ràng, tách Multi-Agent Read-Only Fan-Out và Single-Writer Ownership (Ch. 06) |
| **7** | **Trích dẫn chưa xác minh (Unverified Citations)** | AI trích dẫn `"theo PRD mục 4.2"` hoặc `"file orders.ts dòng 88"` nhưng thực tế nội dung đó không tồn tại | Bắt AI trích nguyên văn câu ngắn + xác minh lại bằng công cụ đọc file thực tế |
| **8** | **Đo năng suất QA bằng số lượng AI sinh ra** | Khen ngợi team vì AI sinh được 1.000 test case/tuần trong khi 70% trùng lặp và không bắt được bug thật | Chuyển KPI sang Defect Detection Effectiveness, Shift-Left catches và Flake Rate |
| **9** | **Blind Self-Healing Locators** | Cho AI tự sửa locator khi test UI fail rồi đánh dấu CI PASS mà không có QA duyệt | Chỉ cho phép Suggest-Only Healing qua Draft PR; giữ trạng thái FAIL cho tới khi duyệt (Ch. 04) |
| **10** | **Stale KB Pollution** | Ghi hàng trăm dòng vào `KNOWLEDGE.md` không có ngày hết hạn, khiến AI test theo luật lỗi thời của năm ngoái | Mọi fact trong `KNOWLEDGE.md` bắt buộc có `source`, `verified_at`, `reverify`, `expiry` (Ch. 05) |
| **11** | **Self-Review Theater** | Hỏi ngay chính phiên AI vừa viết code: *"Kiểm tra lại xem có bug gì không?"* rồi coi đó là đã review | Tách cứng `SELF_REVIEW` ≠ `INDEPENDENT_VERIFIED` qua phiên mới hoặc Verifier Agent (Ch. 06) |
| **12** | **Prompt-Injection Gullibility** | Để AI đọc nội dung email khách hàng/GitHub issue bên ngoài rồi tự động thực thi lệnh shell hoặc API ghi | Coi mọi nội dung ngoài là Untrusted Data; bắt buộc Human Approval cho mọi side-effect (Ch. 02) |

> [!CAUTION]
> **Lời kết của Staff QA:** Công cụ AI mạnh đến đâu (OpenAI Codex, Claude Code hay Google Antigravity) cũng chỉ phản chiếu **kỷ luật kỹ thuật của chính người vận hành nó**. Một QA Engineer thiếu tư duy rủi ro dùng AI sẽ chỉ tạo ra *rác nhanh hơn gấp 10 lần*. Một QA Engineer nắm chắc nền tảng kiểm thử, oracle độc lập, rào chắn bảo mật và quy trình xác minh sẽ dùng AI để nâng chất lượng sản phẩm lên một tầm cao hoàn toàn mới.

---

| Điều hướng | Liên kết |
| --- | --- |
| **← Chương trước** | [06 — Multi-Agent Orchestration cho QA](./06-multi-agent-orchestration.md) |
| **Về đầu Pillar 3** | [Playbook Hub (README)](./README.md) |
| **Về trang chủ Repository** | [AI-testing Root README](../README.md) |
