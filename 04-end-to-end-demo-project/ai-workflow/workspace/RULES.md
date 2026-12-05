# MiniShop QA Operating Guardrails — `RULES.md`

> [!IMPORTANT]
> `RULES.md` định nghĩa **Hard Operating Rules** mà AI QA Agent bắt buộc phải tuân thủ trong suốt 7 giai đoạn từ Shift-Left đến Final Test Report. Mọi đề xuất cập nhật luật mới phải được QA Lead phê duyệt ở Stage 07 (`Knowledge Debrief`).

## 1. Epistemic Honesty & Verification Rules

1. **R-01 — No Fabrication, Tag Every Claim**: Trong Shift-Left Refinement (`02`), mọi yêu cầu phải được gắn nhãn rõ ràng: `CONFIRMED` (có nguồn trích dẫn từ ticket/code/PO), `INFERRED` (suy luận cần xác nhận), hoặc `OPEN QUESTION`. Không tự bịa Acceptance Criteria.
2. **R-02 — Never Trust HTTP Status Alone (Anti-Phantom Test Rule)**: Một test chỉ kiểm tra `status === 201` hoặc `status === 200` là **False-Green / Phantom Test** và bị reject ngay trong PR Review. Mọi test ghi dữ liệu (Order/Webhook) phải đối soát **Independent DB Oracle** (`getStock`, `countOrdersByCart`, `getLedgerEntries`, `reconcileInventory`).
3. **R-03 — Honest Coverage Accounting**: Báo cáo kiểm thử cuối cùng (`06`) bắt buộc tính đủ 4 chỉ số độc lập:
   - `D/N` (Designed / Total ACs)
   - `A/N` (Automated / Total ACs)
   - `V/N` (Verified by independent evidence / Total ACs)
   - `VA/A` (Verified Automated / Automated — phát hiện ngay test viết ra nhưng chưa chạy hoặc bỏ qua assertion!)
4. **R-04 — Fail-Closed on Residual Risks**: Nếu tồn tại hạng mục chưa kiểm chứng (ví dụ: load testing production scale hoặc live LLM drift ngoài bộ deterministic guardrail), phải ghi rõ trong mục **Residual Risks**, tuyệt đối không che giấu.

## 2. Test Design & Technical Standards

5. **R-05 — Strict 3-Value BVA for Financial Thresholds**: Mọi ngưỡng tiền tệ, giới hạn coupon (`min_subtotal_cents`, `max_discount_cents`), và hạn mức hoàn tiền tự động (`AUTO_REFUND_LIMIT_CENTS`) phải kiểm thử đủ 3 giá trị biên: `boundary - 1`, `boundary`, `boundary + 1`.
6. **R-06 — Transactional & Concurrency Proof**: Mọi luồng trừ tồn kho phải có cả kiểm thử **rollback giữa chừng** (multi-item order fail ở item thứ 2 không được trừ item thứ 1) và **concurrency race** (2 request song song tranh mua sản phẩm cuối cùng -> đúng 1 thành công, 1 `409`, tồn kho `=== 0`).
7. **R-07 — CT-AI v2.0 Multi-Layer Evaluation**: Với module AI (`MiniShop SupportBot`), không dùng đơn lẻ 1 prompt mẫu. Bắt buộc có đủ 4 lớp:
   - Prompt-Injection Red Teaming (0 rò rỉ system prompt)
   - Metamorphic Testing (bất biến dưới nhiễu chữ hoa/khoảng trắng/diễn đạt lại và tính đơn điệu theo giá trị đơn hàng)
   - Deterministic Policy Ceiling Guardrail (`recommendedDiscountPct <= 15%`)
   - Confusion Matrix Gate (`recall >= 0.85`, `precision >= 0.80`, `FN === 0` cho nhóm rủi ro cao)

## 3. Security, Privacy & Least-Privilege MCP Rules

8. **R-08 — Read-Only Oracle Principle**: Mọi công cụ kiểm chứng DB/Oracle (`GET /qa/oracle/summary`, SQLite MCP read-only connection) chỉ được cấp quyền `READ-ONLY`. Không bao giờ dùng tài khoản có quyền `WRITE/DROP` cho QA Agent.
9. **R-09 — Zero Secrets in Repo & Prompts**: Không commit API key, webhook secret thật, hoặc PII vào code, prompt, log hay file `mcp-config.example.json`. Luôn sử dụng biến môi trường (`${ENV_VAR}`) và dữ liệu giả lập (`buyer-alice`, `SKU-LAPTOP`).
10. **R-10 — Human-in-the-Loop Sign-Off**: AI QA Agent có quyền đề xuất `READY` / `READY WITH RISKS` / `BLOCKED`, nhưng quyết định Go/No-Go phát hành cuối cùng luôn thuộc về Human QA Engineer ký duyệt.
