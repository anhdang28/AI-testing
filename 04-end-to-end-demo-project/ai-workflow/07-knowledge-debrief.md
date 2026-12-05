# Stage 07 — Post-Ticket Knowledge Debrief & Continuous Learning (`MS-204`)

> [!TIP]
> Vòng đời AI-in-QA chỉ thực sự khép kín khi bài học từ ticket vừa hoàn thành được **chuyển hóa thành bộ nhớ tổ chức có cấu trúc** (`HISTORY`, `KNOWLEDGE.md`, `RULES.md`, và Reusable Skills) thay vì biến mất sau khi đóng chat session.

## 1. Proposed `HISTORY` Entry (For `workspace/KNOWLEDGE.md`)

```markdown
| 2026-06-15 | MS-204 | Tiered Coupon + Idempotent Checkout + SupportBot Guardrail | READY WITH RISKS | Caught 3 PR defects before merge: coupon `<=` off-by-one (`PR-F1`), non-atomic stock check-then-act (`PR-F2`), phantom HTTP-201-only test (`PR-F3`) |
```

## 2. Three Expiry-Tracked `KNOWLEDGE.md` Proposals

Mỗi mục đều có trường `Review-By` rõ ràng để kiểm soát vòng đời tri thức:

| Proposal ID | Category | Pattern / Lesson Learned | Actionable QA Rule for Future Tickets | Review-By |
| :--- | :--- | :--- | :--- | :---: |
| **KB-005** | `Idempotency / Hashing` | Request chứa mảng `items` có thứ tự SKU khác nhau hoặc lặp cùng 1 SKU ở 2 dòng có thể làm sai lệch `request_hash` khi replay nếu không chuẩn hóa (merge & sort SKU) trước khi băm SHA-256. | Mọi test idempotency mới nên bổ sung trường hợp đảo thứ tự mảng `items` hoặc tách dòng SKU để verify canonical hashing. | `2026-12-31` |
| **KB-006** | `Webhook / State Machine` | Webhook `PAYMENT_CANCELLED` đến trễ sau khi đơn đã chuyển sang `PAID` là kịch bản mạng rất phổ biến; nếu không chặn ở tầng state machine sẽ hoàn nhầm tồn kho và ghi sai ledger. | Mọi state transition test của luồng thanh toán phải có negative case `PAID -> CANCELLED` (`409`) bên cạnh positive case `PENDING -> CANCELLED` (hoàn tồn kho). | `2026-12-31` |
| **KB-007** | `CT-AI / Metamorphic` | Kiểm thử guardrail AI chỉ bằng 1 câu prompt "sạch" rất dễ bị qua mặt khi khách viết hoa toàn bộ, chèn nhiều khoảng trắng, hoặc diễn đạt lịch sự để xin giảm giá vượt trần (`40%`). | Mọi chính sách AI mới phải đi kèm ít nhất 2 Metamorphic Relations: **Input Perturbation Invariance** (casing/whitespace/paraphrase) và **Risk Monotonicity** (tăng giá trị tiền tệ không bao giờ nới lỏng escalation). | `2026-12-31` |

## 3. One `RULES.md` Candidate (Escalation to Permanent Guardrail)

> [!IMPORTANT]
> **Candidate `R-11 — Mandatory BVA Fixture Precision Rule`**:
> Khi kiểm thử các ngưỡng tài chính hoặc hạn mức chính sách (như `min_subtotal_cents = 50000` hoặc `AUTO_REFUND_LIMIT_CENTS = 20000`), QA **không được chỉ dùng dữ liệu seed sẵn có giá trị nằm xa biên** (ví dụ `SKU-LAPTOP = 120000`), vì sẽ bỏ lọt lỗi off-by-one `<=` vs `<` như `PR-F1`. Mọi test tài chính bắt buộc khởi tạo fixture cục bộ tạo ra đúng 3 giá trị `boundary - 1`, `boundary`, `boundary + 1`.

- **Approval Status**: Pending Staff QA Lead review for promotion into [`workspace/RULES.md`](./workspace/RULES.md).

## 4. Two Reusable QA Skill Candidates

| Skill Candidate | Trigger Condition | Reusable Workflow Steps | Expected Payoff |
| :--- | :--- | :--- | :--- |
| **`adversarial-pr-diff-auditor`** | Mỗi khi nhận Pull Request chạm vào `order-service`, `payment`, hoặc `tests/*.test.mjs`. | (1) Soát toán tử so sánh biên (`<` vs `<=`); (2) Soát SQL transaction boundary (`BEGIN IMMEDIATE` + guarded `UPDATE`); (3) Quét mọi file test tìm dấu hiệu Phantom Test (chỉ assert `res.status` mà không gọi DB/Oracle). | Chuẩn hóa khả năng bắt 3 nhóm bug phổ biến nhất chỉ trong < 2 phút review. |
| **`ct-ai-guardrail-evaluator`** | Mỗi khi thêm hoặc sửa prompt/policy của tính năng AI (`SupportBot`, recommendation, triage). | (1) Chạy bộ Red-Team Prompt Injection + kiểm tra 0 rò rỉ system prompt; (2) Chạy Metamorphic Perturbation & Monotonicity checks; (3) Tính Confusion Matrix (`TP/FP/TN/FN/Precision/Recall/F1`) và ép cổng `FN === 0` cho nhóm rủi ro an toàn. | Biến kiểm thử AI từ đánh giá cảm tính thành cổng chất lượng định lượng (Quantitative Quality Gate) chạy tự động trên CI. |

## 5. Closed-Loop Feedback Visualization

```mermaid
flowchart LR
    T["Ticket MS-204 Completed"] --> H["Update HISTORY Log"]
    T --> K["Propose KB-005..KB-007 (Expiry-Tracked)"]
    T --> R["Promote R-11 Candidate to RULES.md"]
    T --> S["Extract 2 Reusable QA Skills"]
    H & K & R & S --> N["Next Ticket Starts Smarter (MS-205+)"]
```
