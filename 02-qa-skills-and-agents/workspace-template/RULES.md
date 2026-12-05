# Project Operating Rules & Standing Approvals (`RULES.md`)

> [!IMPORTANT]
> File này quy định các **luật vận hành cụ thể của dự án** (ví dụ: `MiniShop`). Luật tại đây bổ sung hoặc siết chặt thêm từ bộ luật chung của QA Agent Kit (`../../RULES.md`). Khi xảy ra xung đột, **quy tắc an toàn chặt hơn luôn thắng**.

---

## 1. Quy tắc đặc thù dự án (Project-Specific Guardrails)

1. **Tính tiền & Voucher (Zero Tolerance on Money Math)**: Mọi thay đổi liên quan đến tính tổng tiền giỏ hàng, chiết khấu, hoàn tiền hoặc điểm thưởng bắt buộc chạy đủ Boundary Value Analysis (0đ, giá trị âm, tràn giới hạn làm tròn, stack nhiều voucher) và kiểm tra đối chiếu số liệu tận tầng DB (`RO-02`).
2. **Bảo toàn bằng chứng trước khi dọn dẹp (Evidence Before Cleanup)**: Không bao giờ xóa đơn hàng test, hủy voucher hoặc reset trạng thái tài khoản trước khi `verifier` hoàn tất bước kiểm chứng độc lập và ghi verdict.
3. **Không dùng tài khoản thật của khách hàng**: Mọi dữ liệu đầu vào phải lấy từ pool tài khoản cô lập trong [DATA.md](./DATA.md).
4. **Cảnh báo rủi ro môi trường dùng chung**: Bật/tắt feature flag `voucher_stacking` hay chỉnh `flash_sale_quota` trên `staging` ảnh hưởng toàn bộ đội phát triển — bắt buộc qua quy trình **Precheck → Snapshot → Time-Box → Restore → Re-read**.

---

## 2. Bảng Phê duyệt Thường trực (Standing Approvals)

Thay vì làm phiền kỹ sư QA ở mọi thao tác nhỏ vô hại, dự án cấp quyền tự động cho các hành động thuộc nhóm `AUTO-APPROVED`, đồng thời khóa cứng `HUMAN GATE` cho các thao tác có rủi ro.

| Action Category | Specific Action | Approval Level | Required Conditions / Guardrails |
| :--- | :--- | :--- | :--- |
| Đọc ngữ cảnh & code | Đọc workspace files, `git diff`, `git log`, OpenAPI spec | `AUTO-APPROVED` | Read-only hoàn toàn |
| Truy vấn kiểm chứng | Chạy lệnh nằm trong `RO-01` đến `RO-05` của [CONTEXT.md](./CONTEXT.md) | `AUTO-APPROVED` | Không truyền tham số gây full-table scan |
| Chạy test cục bộ | Chạy unit/API/Playwright test trên `local` | `AUTO-APPROVED` | Không gọi endpoint môi trường `staging`/`production` |
| Soạn tài liệu stage 01–07 | Tạo/cập nhật file nháp (`status: DRAFT`) trong `tickets/<ID>/` | `AUTO-APPROVED` | Tôn trọng Single-Writer Lock |
| Thực thi ghi trên `staging` | Tạo đơn hàng test, áp mã voucher trên `staging` | `HUMAN GATE` | Phải dùng prefix `qa_<ticket_id>_`, chốt danh sách case trước khi chạy |
| Thay đổi Shared Config | Đổi feature flag, rate limit, quota trên `staging` | `HUMAN GATE` | Bắt buộc có **Snapshot trước khi sửa**, đặt **Time-Box <= 15 phút**, và **Restore + Re-read** |
| Đăng bình luận ra ngoài | Comment lên Jira/GitHub PR/Slack, đóng ticket | `HUMAN GATE` | `reporter` chỉ soạn bản nháp; con người review và bấm gửi |
| Ghi vào `KNOWLEDGE.md` / `RULES.md` | Cập nhật tri thức dài hạn hoặc luật dự án | `HUMAN GATE` | `debriefer` chỉ đề xuất; con người phê duyệt trước khi merge |
| Chạm vào `uat` hoặc `production` | Mọi lệnh ngoài read-only đã ghi rõ | `FORBIDDEN / EXPLICIT SIGN-OFF` | Mặc định từ chối |

---

## 3. Lệnh Precheck bắt buộc trước khi thực thi (Precheck Commands)

Trước khi bắt đầu Stage 05 (Execution) trên môi trường `staging`, `chief` hoặc `tester` phải chạy bộ Precheck sau và dán output vào mục `Precheck Log` của `05-execution-and-evidence.md`:

```bash
# 1. Kiểm tra sức khỏe dịch vụ staging
curl -sS -o /dev/null -w "health_http=%{http_code}\n" "$STAGING_API/health"

# 2. Kiểm tra phiên bản build đang chạy (tránh test nhầm bản build cũ)
curl -sS "$STAGING_API/version"

# 3. Chụp Snapshot cấu hình dùng chung (Shared State Snapshot)
curl -sS "$STAGING_API/internal/flags/voucher_stacking" > /tmp/qa_snapshot_voucher_stacking.json
cat /tmp/qa_snapshot_voucher_stacking.json
```

> [!WARNING]
> Nếu `health_http` khác `200`, hoặc phiên bản `build_sha` không khớp commit của PR cần test, **DỪNG NGAY LẬP TỨC** và báo `BLOCKED` cho `chief` — không cố chạy test trên môi trường sai phiên bản.

---

## 4. Quy tắc Khôi phục Trạng thái (Restore & Re-read Verification)

Nếu test buộc phải thay đổi cấu hình dùng chung (sau khi đã qua `HUMAN GATE`):
1. Lưu giá trị gốc vào file snapshot và ghi rõ trong `05-execution-and-evidence.md`.
2. Sau khi `verifier` xác nhận xong bằng chứng (hoặc hết Time-Box), `chief` thực hiện lệnh khôi phục về đúng giá trị snapshot.
3. Thực hiện lệnh **Re-read** (đọc lại từ API/DB thực tế) và đính kèm kết quả chứng minh cấu hình đã trở về nguyên trạng `RESTORED & VERIFIED`.
