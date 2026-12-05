---
name: knowledge-debrief
description: Runs a structured post-ticket learning loop that extracts verified operational facts into KNOWLEDGE.md proposals with source, verified date, reverify method, and expiry metadata, promotes timeless constraints to RULES.md candidates, records HISTORY.md entries, and identifies repeatable Skill Candidates requiring explicit human approval before persistence. Use after finishing a ticket QA run or incident postmortem.
---

# Knowledge Debrief — Post-Ticket Learning Loop & Memory Governance

Skill này khép kín vòng đời QA sau mỗi ticket hoặc sự cố: biến kinh nghiệm rời rạc thành **tri thức có kiểm chứng, có hạn sử dụng và có chủ sở hữu**, đồng thời chống tình trạng "nhiễu bộ nhớ" (memory rot) trong workspace AI.

## Memory Promotion Pipeline

```mermaid
flowchart TD
    I["Completed Ticket Artifacts (RUN.md, evd.jsonl, Debug Notes)"] --> F{"Verified & Reusable?"}
    F -->|"No / One-off Noise"| D["Discard (Keep only in Ticket Archive)"]
    F -->|"Yes — Operational Fact"| K["KNOWLEDGE.md Proposal (with Expiry)"]
    F -->|"Yes — Timeless Guardrail"| R["RULES.md Candidate"]
    F -->|"Yes — Audit Trail"| H["HISTORY.md Entry"]
    F -->|"Yes — Pattern Used >= 2x"| S["Skill Candidate Proposal"]
    K --> G["Explicit Human Approval Gate"]
    R --> G
    H --> G
    S --> G
    G -->|"Approved"| P["Persist to Long-Term Memory"]
```

## 1. Classification & Promotion Criteria

| Đích lưu trữ | Dành cho loại thông tin nào | Tiêu chí bắt buộc | Ví dụ (`MiniShop` / `Wallet ABC`) |
| :--- | :--- | :--- | :--- |
| **`KNOWLEDGE.md`** | Sự thật vận hành (operational facts) về hệ thống, API quirks, test env, data setup — **có thể thay đổi theo thời gian**. | Có bằng chứng xác minh thật; **bắt buộc** đủ 4 trường metadata (`source`, `verified_date`, `reverify_method`, `expiry`). | Sandbox cổng thanh toán tự reset dữ liệu vào `02:00 UTC` Chủ Nhật; webhook retry sau 30s/120s. |
| **`RULES.md`** | Nguyên tắc/ràng buộc **bất biến theo thời gian** (timeless guardrails) giúp ngăn lỗi lặp lại. | Rút ra từ sự cố/bug nghiêm trọng; ngắn gọn, kiểm tra được (enforceable), không phụ thuộc phiên bản tạm thời. | "Mọi endpoint tạo giao dịch tài chính bắt buộc kiểm chứng Idempotency + Concurrency Race + Read-only SQL ledger invariant." |
| **`HISTORY.md`** | Nhật ký tóm tắt kết quả theo dòng thời gian (1–3 dòng/ticket). | Ngày, Ticket ID, Verdict cuối, rủi ro lớn/bug đã bắt được, link artifact lưu trữ. | `2026-05-10 | SHOP-412 | READY WITH RISKS | Caught voucher concurrency race; 2 P3 UI cases deferred.` |
| **`Skill Candidate`** | Quy trình lặp lại hữu ích xuyên suốt nhiều ticket. | **Quy tắc ≥ 2 lần:** Chỉ đề xuất nâng cấp thành Skill mới hoặc mở rộng Skill cũ khi quy trình đã lặp lại thực tế **từ 2 lần trở lên**. | Quy trình tạo chữ ký HMAC + gửi batch out-of-order webhook đã dùng ở cả `MiniShop` & `Wallet ABC`. |

## 2. Mandatory `KNOWLEDGE.md` Proposal Schema

> [!WARNING]
> **Anti-Staleness Rule:** Mọi đề xuất vào `KNOWLEDGE.md` thiếu bất kỳ trường nào trong 4 trường `source`, `verified_date`, `reverify_method`, hoặc `expiry` đều **không hợp lệ** và phải bị loại bỏ trước khi trình duyệt. Sự thật không có hạn dùng sẽ sớm biến thành thông tin sai lệch dẫn đường cho AI!

```yaml
- id: KB-MINISHOP-014
  fact: "Endpoint POST /api/v1/checkout/apply-voucher làm tròn tiền giảm xuống (Math.floor) về đơn vị VND và khóa dòng voucher bằng SELECT ... FOR UPDATE."
  source: "Ticket SHOP-412, PR #891 (src/checkout/voucher.service.ts), verified via evd.jsonl#L18-L24"
  verified_date: "2026-05-10"
  reverify_method: "Chạy lại API test TC-001 & TC-003 trên staging hoặc đọc lại voucher.service.ts"
  expiry: "2026-08-10" # 90 ngày; tự động đánh dấu STALE cần re-verify sau ngày này
```

**Khuyến nghị thời hạn `expiry` mặc định:**
- Hành vi môi trường / sandbox / test accounts: **30–60 ngày**.
- Quy ước nghiệp vụ / API behavior ổn định: **90 ngày**.
- Kiến trúc core ít thay đổi: **180 ngày**.

## 3. Explicit Human Approval Gate

> [!CAUTION]
> **Never Persist Silently:** Agent **tuyệt đối không** tự ý ghi đè `KNOWLEDGE.md`, `RULES.md`, `HISTORY.md`, hay tạo file `SKILL.md` mới khi chưa nhận được xác nhận tường minh từ con người.

Xuất bản đề xuất gọn gàng vào `runs/<ticket-id>/07-debrief-proposal.md` theo định dạng để con người duyệt trong 1 phút:
1. **Proposed `KNOWLEDGE.md` Additions / Updates / Removals** (kèm đủ 4 trường metadata; chỉ ra các fact cũ vừa phát hiện đã `STALE`).
2. **Proposed `RULES.md` Candidates** (tối đa 1–2 rule sắc gọn, tránh làm phình bộ quy tắc).
3. **Proposed `HISTORY.md` Entry** (1 dòng chuẩn format).
4. **Skill Candidates (Used >= 2x)** (ghi rõ 2+ ngữ cảnh đã lặp lại và phạm vi skill đề xuất).
5. **Approval Prompt:** Yêu cầu người dùng phản hồi rõ các mục được duyệt (ví dụ: *"Approve KB-1, HISTORY; Reject RULE-1"*).

## Verification Checklist
- [ ] Chỉ trích xuất sự thật đã có bằng chứng trực tiếp trong quá trình thực thi (không đưa giả định chưa kiểm chứng vào `KNOWLEDGE.md`).
- [ ] 100% mục đề xuất cho `KNOWLEDGE.md` có đầy đủ `source`, `verified_date`, `reverify_method`, `expiry`.
- [ ] Các `RULES.md` candidate thực sự timeless, không trùng lặp với rule đã tồn tại.
- [ ] Mọi `Skill Candidate` đều chứng minh được tần suất sử dụng **>= 2 lần**.
- [ ] Đã dừng lại chờ Human xác nhận rõ ràng trước khi chỉnh sửa các file bộ nhớ dài hạn.
