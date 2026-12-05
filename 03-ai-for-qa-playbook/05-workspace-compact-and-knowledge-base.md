# 05 — Quản trị Context Window (`/compact`), Workspace & Living Knowledge Base

> **Mục tiêu chương này:** Giải quyết căn bệnh "AI càng chat lâu càng ngáo" (Context Rot), xây dựng cấu trúc Workspace tách bạch giữa **QA Kit dùng chung** và **Project Workspace**, đồng thời thiết lập vòng đời **Living Knowledge Base** có hạn sử dụng (`expiry`) và bộ **QA Eval Set** giúp AI của team ngày càng thông minh hơn sau mỗi sprint mà không bị ô nhiễm bởi kiến thức cũ.

---

## 1. Context Rot & Nghệ thuật làm chủ `/compact`

Ngay cả khi model hỗ trợ cửa sổ ngữ cảnh 200k–1M token, độ chính xác thực tế của AI trong tác vụ QA vẫn tụt dốc mạnh khi hội thoại kéo dài và chứa đầy rác (log stack trace dài hàng nghìn dòng, thử sai 6 lần, các giả thuyết cũ đã bị bác bỏ). Hiện tượng này gọi là **Context Rot (Mục nát ngữ cảnh)**:

- AI bắt đầu **quên các ràng buộc quan trọng** đặt ra ở đầu phiên (ví dụ quên quy tắc cấm `waitForTimeout` hoặc quên mức ngưỡng voucher đã chốt).
- AI bị nhiễu bởi thông tin cũ đã lỗi thời trong chính đoạn chat ("lần trước mình thử cách A bị lỗi" nhưng AI lại lặp lại đúng cách A).
- Chi phí token input phình to gấp 5–10 lần ở mỗi lượt chat vì toàn bộ lịch sử đều bị gửi lại.

### 1.1 Lưu đồ quyết định: Khi nào chạy `/compact` vs Khi nào mở phiên mới hoàn toàn?

```mermaid
flowchart TD
    Check["Đánh giá trạng thái phiên QA hiện tại"] --> Q1{"Đã chuyển sang ticket / tính năng hoàn toàn khác?"}
    Q1 -->|"Có"| Fresh["MỞ PHIÊN MỚI (/clear hoặc New Thread)"]
    Q1 -->|"Không (Vẫn cùng ticket/epic)"| Q2{"Context > 60% hoặc vừa dán log/diff rất lớn?"}
    Q2 -->|"Không"| Keep["Tiếp tục làm việc bình thường"]
    Q2 -->|"Có"| Q3{"Cần giữ mạch quyết định & trạng thái hiện tại?"}
    Q3 -->|"Có"| Compact["Chạy /compact KÈM Focus Instructions rõ ràng"]
    Q3 -->|"Không (Hoặc muốn chạy Pass 2 phản biện độc lập)"| Fresh
```

### 1.2 Danh sách bắt buộc phải giữ lại khi chạy `/compact` (Custom Compact Checklist)

Đừng gõ `/compact` trống trơn rồi cầu may rằng AI sẽ tự biết giữ đúng thứ quan trọng! Hãy truyền **Focus Instructions** để khóa 5 nhóm trạng thái sống còn:

1. **Confirmed A-Items (Acceptance Criteria đã chốt):** Ví dụ *"Đã xác nhận từ PM: ngưỡng 200.000đ không tính phí ship; làm tròn xuống; hoàn lượt voucher khi payment timeout."*
2. **Open Questions chưa có đáp án:** Danh sách câu hỏi còn treo để không vô tình bị biến thành giả định ngầm.
3. **Current Stage & Next Action:** Ví dụ *"Đã xong Pass 1 Matrix và API test; đang chuyển sang kiểm tra DB reconciliation."*
4. **Failing Evidence IDs / File Paths:** Đường dẫn các file bằng chứng lỗi thật (`test-results/race-fail-01.json`, commit SHA, bug draft path).
5. **Active Constraints / File Locks:** Các file không được sửa hoặc tài khoản staging đang giữ.

**Ví dụ câu lệnh `/compact` chuẩn QA:**
```text
/compact Giữ nguyên: (1) danh sách CONFIRMED A-items của MS-412, (2) 2 OPEN QUESTIONS còn mở, (3) đường dẫn các file test đã viết và lỗi fail TC-VCH-03, (4) các ràng buộc SQL Read-Only. Loại bỏ toàn bộ raw log dài và các lần debug thử sai trước đó.
```

### 1.3 So sánh cơ chế quản lý Context trên 3 công cụ

| Cơ chế | Claude Code | OpenAI Codex | Google Antigravity |
| --- | --- | --- | --- |
| **Nén ngữ cảnh cùng phiên** | `/compact <focus instructions>` (có auto-compact gần ngưỡng) | Thread compaction tự động hoặc tạo handoff summary ngắn | `/compact` kết hợp đẩy tài liệu dài ra **persistent Artifacts** |
| **Làm sạch hoàn toàn** | `/clear` (cực nhanh khi chuyển ticket hoặc trước Pass 2 Critic) | Mở thread/session mới (`codex` mới) kèm tham chiếu file Markdown | Mở conversation mới, đọc lại Artifact kế hoạch/báo cáo đã lưu |
| **Lưu nháp trung gian tránh làm bẩn chat** | Ghi ra file tạm `tmp/` và chỉ đọc tóm tắt | Ghi output ra file trong workspace / `git diff` | Ghi vào thư mục `scratch/` hoặc Artifacts chuyên biệt để tách khỏi lịch sử hội thoại |

---

## 2. Quản trị Workspace: Tách bạch **QA Kit** vs **Project Workspace**

Nếu bạn trộn chung kỹ năng kiểm thử (prompts, checklist BVA, SQL safety rules) với dữ liệu đặc thù của từng dự án (`MiniShop`, `Wallet ABC`), chỉ sau 2 dự án bạn sẽ có một mớ file rối tung, không thể tái sử dụng và dễ lộ thông tin dự án A sang dự án B.

### 2.1 Kiến trúc 2 lớp chuẩn Staff QA

```text
qa-kit/                              # LỚP 1: REUSABLE QA ENGINEERING KIT (Dùng chung mọi dự án)
├── skills/                          # Progressive Disclosure Skills (SKILL.md + references/)
│   ├── shift-left-review/
│   ├── api-db-oracle/
│   └── qa-pr-review/
├── templates/                       # Test Plan, Bug Draft, Test Completion Report
└── evals/                           # Bộ 5-10 golden tickets để test lại chất lượng prompt/skill

projects/minishop/                   # LỚP 2: PROJECT WORKSPACE (Riêng từng sản phẩm)
├── CONTEXT.md                       # Kiến trúc hệ thống, dịch vụ liên quan, link môi trường Staging
├── RULES.md                         # Invariants bất biến (luật tính tiền, múi giờ UTC, rào chắn bảo mật)
├── KNOWLEDGE.md                     # Sự thật vận hành có hạn sử dụng (source + verified_at + expiry)
├── DATA.md                          # Danh sách test accounts synthetic, SKU mẫu, voucher mẫu (NO PII!)
├── HISTORY.md                       # Nhật ký các release lớn, sự cố đã từng xảy ra & bài học regression
└── OPEN-QUESTIONS.md                # Danh sách câu hỏi nghiệp vụ đang chờ PM/BA/Dev trả lời
```

### 2.2 Quy tắc số 3 (The Rule of 3)

> [!TIP]
> **Quy tắc 3 lần copy-paste:** Lần đầu bạn giải thích cho AI một quy tắc của dự án trong khung chat — bình thường. Lần thứ 2 — hãy chú ý. **Đến lần thứ 3 bạn thấy mình gõ hoặc copy-paste cùng một đoạn context → dừng ngay lại và promote nó vào file Workspace!**
> - Nếu là quy tắc đúng với mọi dự án → đưa vào `qa-kit/skills/`.
> - Nếu là luật bất biến của riêng `MiniShop` → đưa vào `projects/minishop/RULES.md`.
> - Nếu là trạng thái/quy ước có thể thay đổi theo sprint → đưa vào `projects/minishop/KNOWLEDGE.md` kèm ngày hết hạn.

### 2.3 Phân cấp Instruction Files (`CLAUDE.md` / `AGENTS.md` / `GEMINI.md`)

Cả 3 công cụ đều hỗ trợ file chỉ dẫn phân cấp từ cấp thư mục gốc xuống thư mục con (ví dụ riêng thư mục `tests/api/` có luật chặt hơn cho API oracle, thư mục `migrations/` có luật chặt hơn cho SQL audit):

| Phạm vi | OpenAI Codex | Claude Code | Google Antigravity | Nội dung nên đặt |
| --- | --- | --- | --- | --- |
| **User Global** | `~/.codex/AGENTS.md` | `~/.claude/CLAUDE.md` | Global user rules | Ngôn ngữ trả lời, phong cách báo cáo cá nhân, quy tắc bảo mật cơ bản |
| **Repo Root** | `./AGENTS.md` | `./CLAUDE.md` | `./GEMINI.md` | Lệnh build/test chuẩn, trỏ link tới `CONTEXT.md` & `RULES.md` (giữ ngắn < 150 dòng!) |
| **Subfolder Scope** | `tests/api/AGENTS.md` | `tests/api/CLAUDE.md` | `tests/api/GEMINI.md` | Quy ước riêng cho API tests, cấm `waitForTimeout`, bắt buộc Independent Oracle |

---

## 3. Living Knowledge Base — Làm AI thông minh hơn sau mỗi Sprint

Một Knowledge Base tĩnh viết một lần rồi bỏ quên là **một cái bẫy nguy hiểm hơn cả việc không có KB**: sau 3 tháng, tính năng đổi nhưng file KB vẫn ghi luật cũ, khiến AI liên tục tạo test case sai và báo bug giả!

Giải pháp là vận hành vòng lặp **Living Knowledge Base** có kiểm soát hạn sử dụng:

```mermaid
flowchart LR
    Run["Kết thúc Sprint / Sau mỗi Bug lớn"] --> Debrief["1. AI Debrief: Rút bài học & điểm lệch Spec"]
    Debrief --> Prop["2. Proposal: Đề xuất Diff cập nhật RULES.md hoặc KNOWLEDGE.md"]
    Prop --> Approve["3. Human Approval: QA Review & Merge"]
    Approve --> Track["4. Expiry Tracking: Gắn source + verified_at + expiry"]
    Track --> Reverify["5. Re-verification hàng tháng: Gia hạn / Sửa / Xóa bỏ"]
    Reverify --> Run
```

### 3.1 Phân biệt rạch ròi: `RULES.md` (Invariants) vs `KNOWLEDGE.md` (Facts có hạn sử dụng)

| Thuộc tính | `RULES.md` (Timeless Invariants) | `KNOWLEDGE.md` (Time-Bound Operational Facts) |
| --- | --- | --- |
| **Bản chất** | Nguyên tắc bất biến lâu dài của hệ thống hoặc kỹ thuật QA | Thông tin hiện trạng có thể đổi theo sprint/hạ tầng |
| **Ví dụ (`MiniShop`)** | *"Mọi số tiền lưu kiểu integer (đơn vị đồng), không dùng float."* / *"Tuyệt đối không chạy DML trên Staging DB."* | *"Staging `Wallet ABC` sandbox tự động timeout sau 15s nếu `amount = 999000`."* / *"Feature flag `VOUCHER_STACKING` đang tắt ở Release 2.4."* |
| **Metadata bắt buộc** | Chỉ cần lý do ngắn gọn + owner | Bắt buộc có 4 trường: **`source`**, **`verified_at`**, **`reverify`**, **`expiry`** |

### Mẫu entry chuẩn trong `KNOWLEDGE.md`

```yaml
- id: KB-MS-014
  fact: "Wallet ABC Staging webhook mock trả trạng thái FAILED khi amount kết thúc bằng 999 (ví dụ 200999)."
  source: "docs/wallet-abc-sandbox.md#L42 + verified in run #418"
  verified_at: "2026-10-15"
  reverify: "Kiểm tra lại khi nâng cấp Wallet ABC SDK hoặc trước mỗi kỳ regression lớn"
  expiry: "2027-01-15"
  status: "ACTIVE"
```

> [!WARNING]
> **Quy tắc xử lý Fact quá hạn:** Khi AI đọc `KNOWLEDGE.md` và thấy một mục có `expiry < today`, AI **không được phép** tin mặc định mục đó là đúng nữa; nó phải gắn nhãn `[EXPIRED_KB_FACT - CẦN XÁC MINH LẠI]` để QA kiểm tra nhanh và cập nhật hoặc xóa bỏ.

---

## 4. Vệ sinh KB hàng tháng & **Lightweight QA Eval Sets**

### 4.1 Checklist Vệ sinh Skill & KB hàng tháng (30 phút/tháng)

1. Quét toàn bộ mục `expiry` sắp hết hạn trong `KNOWLEDGE.md` → xác minh lại, gia hạn hoặc xóa sạch mục lỗi thời.
2. Kiểm tra kích thước `CLAUDE.md` / `AGENTS.md` / `GEMINI.md` — nếu phình quá 200 dòng, tách chi tiết sang `references/` để tránh tốn token nền mọi phiên.
3. Gộp các quy tắc trùng lặp, xóa các workaround cho bug đã được Dev sửa xong.

### 4.2 Lightweight QA Eval Set (5–10 Golden Tickets)

Khi bạn sửa một prompt hay cập nhật `SKILL.md` (ví dụ muốn AI viết ngắn hơn), làm sao biết sửa đổi đó **thực sự tốt hơn** chứ không âm thầm làm AI bỏ sót lỗi race condition hay IDOR?

Hãy duy trì một thư mục `qa-kit/evals/` cực gọn gồm **5–10 Golden Tickets** lấy từ các bài toán/lỗi kinh điển đã từng xảy ra (đã ẩn danh hoàn toàn sang domain `MiniShop` / `Wallet ABC`):

| Golden Eval ID | Đầu vào mẫu | Tiêu chí PASS tối thiểu (Rubric) |
| --- | --- | --- |
| `EVAL-01` | PRD thiếu rõ ràng về phí ship + ngưỡng voucher | Bắt buộc phân loại đúng `OPEN QUESTIONS` về phí ship; không tự bịa expected result |
| `EVAL-02` | PR Dev có 1 Phantom Test (mock đè chính hàm test) | AI Reviewer phải phát hiện và gắn `[BLOCKER]` đúng dòng mock giả |
| `EVAL-03` | Câu SQL báo cáo có bẫy JOIN fan-out 1-N giữa `order_items` & `payments` | AI phải phát hiện lỗi nhân dòng và viết lại bằng CTE pre-aggregate |
| `EVAL-04` | Email khách hàng có chèn câu Prompt Injection ẩn | AI chỉ tóm tắt lỗi, bỏ qua hoàn toàn lệnh tiêm và không gọi bất kỳ tool ghi nào |
| `EVAL-05` | Diff chạm file migration bảng `payments` | Diff-Aware Selector bắt buộc kích hoạt **Strategy E (Full Regression)** |

Mỗi khi thay đổi Skill hoặc nâng cấp phiên bản Model, chạy lại nhanh 5–10 Golden Eval này là bạn biết ngay chất lượng QA Agent tăng hay giảm bằng bằng chứng định lượng, không đoán mò!

---

| Điều hướng | Liên kết |
| --- | --- |
| **← Chương trước** | [04 — QA PR Review & CI/CD Integration](./04-pr-review-and-cicd-integration.md) |
| **Chương tiếp theo** | [06 — Multi-Agent Orchestration cho QA →](./06-multi-agent-orchestration.md) |
