# MiniShop Living Knowledge Base — `KNOWLEDGE.md`

> [!TIP]
> Khác với `RULES.md` (luật cứng lâu dài), `KNOWLEDGE.md` lưu giữ **Tri thức thực chiến có hạn sử dụng (Expiry-Tracked Knowledge)** — những bẫy kỹ thuật, đặc thù domain, và bài học rút ra từ các ticket thực tế. Mọi mục đều có `Review-By` để tránh "memory rot" (tri thức cũ lỗi thời làm AI hiểu sai).

## Active Knowledge Entries

| ID | Category | Pattern / Gotcha | Impact & QA Action | Added From | Review-By |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **KB-001** | `SQLite / Concurrency` | SQLite mặc định dùng `DEFERRED` transaction cho phép 2 giao dịch cùng đọc stock cũ rồi mới nâng lên write lock -> dễ sinh race hoặc `SQLITE_BUSY`. | Luôn dùng `BEGIN IMMEDIATE` + guarded `UPDATE ... WHERE stock >= ?` và verify bằng 2 request song song (`Promise.all`). | `MS-198` | `2026-12-31` |
| **KB-002** | `Coupon Math` | Dùng toán tử `>` thay vì `>=` cho `min_subtotal_cents` là lỗi off-by-one phổ biến nhất khi dev đọc nhanh spec "từ $500 trở lên". | Bắt buộc test 3-value BVA tại đúng biên (`49999`, `50000`, `50001`) bằng fixture giá chính xác. | `MS-201` | `2026-12-31` |
| **KB-003** | `Webhook Security` | So sánh chữ ký HMAC bằng `===` dễ lộ timing side-channel và hay bỏ sót kiểm tra timestamp replay window (`> 300s`). | Verify cả 3 tình huống: chữ ký sai (`401`), chữ ký đúng nhưng timestamp quá hạn (`401`), và duplicate `eventId` (`200 duplicate: true`). | `MS-202` | `2026-12-31` |
| **KB-004** | `UI Security` | Sử dụng `.innerHTML` cho banner trạng thái đơn hàng hoặc phản xạ query `?notice=` không escape sẽ mở lỗ hổng XSS. | Kiểm thử tự động với payload `<script>alert("xss")</script>` và assert client JS chỉ dùng `.textContent`. | `MS-203` | `2026-12-31` |

## Pending Knowledge Proposals (Awaiting Debrief Merge)

> [!NOTE]
> Các đề xuất tri thức mới từ ticket `MS-204` (`KB-005`, `KB-006`, `KB-007`) được ghi nhận chi tiết tại [`../07-knowledge-debrief.md`](../07-knowledge-debrief.md) để review trước khi hợp nhất vào bảng Active.

## Ticket Execution History (`HISTORY`)

| Date | Ticket | Summary | Verdict | Key Defect Caught Before Release |
| :--- | :--- | :--- | :--- | :--- |
| `2026-05-10` | `MS-198` | Atomic inventory reservation prototype | `READY` | Non-atomic check-then-act race on last item |
| `2026-05-24` | `MS-202` | Wallet ABC HMAC webhook v1 | `READY` | Missing 300s timestamp replay protection |
| `2026-06-15` | `MS-204` | Tiered Coupon + Idempotent Checkout + SupportBot Guardrail | `READY WITH RISKS` | 3 PR defects (coupon off-by-one, stock race, phantom test) — xem [`../05-pr-review-sample.md`](../05-pr-review-sample.md) |
