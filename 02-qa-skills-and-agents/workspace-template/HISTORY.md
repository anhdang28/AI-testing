# Ticket Debrief History (`HISTORY.md`)

> [!NOTE]
> File này lưu nhật ký bài học sau mỗi ticket theo thứ tự **mới nhất lên đầu (Reverse-Chronological)**. Chỉ `debriefer` soạn bản nháp ở Stage 07 và chỉ được thêm vào đây sau khi kỹ sư QA phê duyệt.

Mục tiêu của `HISTORY.md` là tạo **trí nhớ tổ chức ngắn gọn, tìm kiếm nhanh** để khi team gặp ticket tương tự sau 3 tháng, agent biết ngay từng có bẫy nào, vùng nào hay hồi quy (regression hotspot) và chỉ số coverage trung thực đạt bao nhiêu.

---

## Mẫu chuẩn một mục lịch sử (Entry Template)

```markdown
## [<TICKET-ID>] <Tiêu đề ngắn gọn> — <YYYY-MM-DD>
- **Module / Risk Level**: `<module>` | `High / Medium / Low`
- **Final Verdict**: `PASS` / `PARTIAL` / `FAIL` (Verified by `verifier`)
- **Coverage Honest Metrics**: `D/N = x/y` | `A/N = x/y` | `V/N = x/y` | `VA/A = x/y`
- **Key Findings & Bugs Caught**:
  - `BUG-xxx` (Severity): Mô tả ngắn gốc rễ và tác động.
- **Unverified / Residual Risks**: Ghi rõ phần nào chưa chạy được và lý do (môi trường, dependency, out-of-scope).
- **Knowledge / Rules Promoted**:
  - Added to `KNOWLEDGE.md`: `K-xxx` (Expiry: `YYYY-MM-DD`)
  - Proposed to `RULES.md`: `<rule summary or None>`
- **Next-Time Prevention**: 1–2 hành động cụ thể để lần sau không lặp lại sự cố/mất thời gian.
```

---

## Nhật ký mẫu (Example Entry — `MiniShop`)

## [MS-204] Flash Sale Voucher Stacking & Hold Expiry — `2026-04-05`
- **Module / Risk Level**: `Checkout / Promotions` | `High`
- **Final Verdict**: `PARTIAL` (2 edge cases deferred due to payment sandbox maintenance; core release gate `PASS`)
- **Coverage Honest Metrics**: `D/N = 18/18` | `A/N = 16/18` | `V/N = 16/18` | `VA/A = 16/16`
- **Key Findings & Bugs Caught**:
  - `BUG-812` (`Critical`): Khi áp mã phần trăm + mã freeship trong khung giờ flash sale, tổng chiết khấu làm tròn xuống sai 1đ khiến chữ ký HMAC gửi sang payment gateway bị từ chối (`HTTP 400`). Phát hiện bởi `tester` ở biên giá trị lẻ (`99,999đ`) và truy ra nguyên nhân gốc bởi `debugger` tại `priceCalculator.ts`.
  - `BUG-815` (`Medium`): Hai request checkout đồng thời từ cùng tài khoản vượt qua bước kiểm tra giới hạn 1 lượt/user của voucher do thiếu `SELECT ... FOR UPDATE` (race condition phát hiện bởi `code-reviewer` trước khi merge).
- **Unverified / Residual Risks**:
  - `TC-17`, `TC-18` (luồng hoàn tiền một phần qua cổng thanh toán bên thứ 3 khi hủy đơn flash sale) chưa chạy được vì sandbox bảo trì — đã lập ticket theo dõi `MS-219` và ghi rõ trong release report.
- **Knowledge / Rules Promoted**:
  - Added to `KNOWLEDGE.md`: `K-005` (Inventory hold TTL 10 phút, Expiry: `2026-07-05`).
  - Proposed to `RULES.md`: Bổ sung trường hợp giá trị lẻ (`99,999đ`) vào checklist bắt buộc của mọi ticket chạm tiền tệ.
- **Next-Time Prevention**: Luôn kiểm tra trạng thái payment sandbox ngay trong bước Precheck (Stage 05) thay vì đợi chạy tới ca test thứ 17 mới phát hiện môi trường bảo trì.
