# Test Data, Accounts & Isolation Contract (`DATA.md`)

> [!CAUTION]
> **Tuyệt đối không lưu mật khẩu thật, API token, private key hay dữ liệu cá nhân (PII) của người dùng thật trong file này.** Mọi thông tin đăng nhập phải tham chiếu qua biến môi trường (environment variables) được quản lý bởi secret manager của team.

File `DATA.md` quản lý tài khoản kiểm thử, quy tắc đặt tên dữ liệu cô lập và cơ chế khóa tài khoản (Account Locking) nhằm triệt tiêu lỗi tranh chấp dữ liệu (test data race condition) khi nhiều người hoặc nhiều luồng automation chạy song song.

---

## 1. Danh mục Tài khoản Kiểm thử (Sanitized Account Pool)

| Account Alias | Role / Tier | Identifier Pattern | Secret Env Var | Environment | Mutability / Lock Policy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `acc_std_01` | Standard Customer | `qa.std.01@minishop.example` | `$MINISHOP_QA_STD01_PASS` | `staging` | **Exclusive Lock** khi test giỏ hàng/voucher |
| `acc_std_02` | Standard Customer | `qa.std.02@minishop.example` | `$MINISHOP_QA_STD02_PASS` | `staging` | Dành riêng cho Playwright CI |
| `acc_vip_01` | VIP Tier (Free Ship) | `qa.vip.01@minishop.example` | `$MINISHOP_QA_VIP01_PASS` | `staging` | **Exclusive Lock** — không đổi hạng thành viên |
| `acc_merchant_01` | Seller / Store Admin | `qa.merchant.01@minishop.example` | `$MINISHOP_QA_MERCH01_PASS` | `staging` | **Golden Seed** — chỉ đọc, không sửa cấu hình shop |
| `acc_ro_auditor` | Read-Only Support | `qa.ro.auditor@minishop.example` | `$MINISHOP_QA_RO_TOKEN` | `staging`, `uat` | Shared Read-Only cho `verifier` & `debugger` |

---

## 2. Quy tắc Cô lập Dữ liệu (Data Isolation Rules)

1. **Naming Convention bắt buộc**: Mọi bản ghi mới tạo trong quá trình test (đơn hàng, sản phẩm nháp, mã voucher test, địa chỉ giao hàng) phải tuân theo định dạng:
   ```text
   qa_<ticket_id>_<yyyymmdd>_<short_rand>
   Ví dụ: qa_MS204_20260405_a7f2
   ```
2. **Không dùng chung giỏ hàng giữa các ca test**: Mỗi ca test tự động hoặc thủ công phải khởi tạo giỏ hàng sạch (hoặc tạo tài khoản tạm theo run) để tránh trạng thái tồn dư từ ca test trước làm sai lệch kết quả.
3. **Bảo vệ Golden Seed Data**: Các sản phẩm mẫu và tài khoản đánh dấu `Golden Seed` (ví dụ `SKU-GOLDEN-001`, `acc_merchant_01`) chỉ dùng làm dữ liệu nền; tuyệt đối không xóa, không chỉnh giá, không làm cạn tồn kho.

---

## 3. Cơ chế Khóa Tài khoản & Tránh Race Condition (Locking Protocol)

```mermaid
sequenceDiagram
    participant QA as Tester / Code-Tester
    participant Lock as Active Locks Table
    participant Env as Staging Environment
    participant Ver as Independent Verifier

    QA->>Lock: 1. Kiểm tra & đăng ký khóa (Account + Ticket + TTL)
    QA->>Env: 2. Thực thi test & lưu bằng chứng (Response/DB/Screenshot)
    Ver->>Env: 3. Đọc lại bằng chứng độc lập (Read-Only)
    Ver-->>QA: 4. Trả Verdict (PASS / PARTIAL / FAIL)
    QA->>Env: 5. Dọn dữ liệu tạm (Cleanup sau khi đã Verify)
    QA->>Lock: 6. Giải phóng khóa (Release Lock)
```

### Bảng Trạng thái Khóa hiện hành (Active Locks)

| Account / Resource | Locked By | Ticket ID | Locked At (UTC) | TTL (Minutes) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `acc_std_01` | — | — | — | — | `AVAILABLE` |
| `acc_vip_01` | — | — | — | — | `AVAILABLE` |
| `flag:voucher_stacking` | — | — | — | — | `AVAILABLE` |

> [!TIP]
> Nếu một khóa đã vượt quá `TTL` (mặc định 30 phút cho tài khoản, 15 phút cho shared config), `chief` cần kiểm tra với người giữ khóa trước khi thu hồi hoặc khôi phục snapshot.

---

## 4. Quy tắc Dọn dẹp Sau Kiểm chứng (Post-Verification Cleanup)

- **Thứ tự bất biến**: `Execute` → `Capture Evidence` → `Independent Verify` → `Cleanup`.
- Không bao giờ chạy teardown tự động xóa mất bản ghi DB mà `verifier` cần kiểm tra lại cho các ticket rủi ro cao. Nếu dùng test automation có teardown, phải chụp lại đầy đủ artifact (HTTP trace, DB query snapshot, Playwright trace zip) vào thư mục bằng chứng trước khi teardown chạy.
