# Coverage Metrics Contract & Verdict Criteria

Tài liệu chuẩn hóa công thức tính chỉ số cho skill [`../SKILL.md`](../SKILL.md), giúp mọi báo cáo QA nhất quán và không thể bị "làm đẹp số liệu".

## 1. Exact Metric Definitions

Gọi **`N`** là tổng số test case / kịch bản kiểm thử thuộc phạm vi đã chốt (Scoped Test Cases trong RTM cho ticket/release).

| Metric | Công thức | Định nghĩa chính xác | Anti-Gaming Guardrail |
| :--- | :--- | :--- | :--- |
| **`D/N`** | `Designed / N` | Tỷ lệ phạm vi đã có thiết kế test case rõ bước, test data và Independent Oracle. | Không tính các gạch đầu dòng mơ hồ chưa có Oracle. |
| **`A/N`** | `Automated / N` | Tỷ lệ phạm vi đã được hiện thực hóa thành test tự động chạy được trong repo/CI. | Không tính test bị `skip`, `@quarantine`, hoặc Phantom Test không có assertion thật. |
| **`V/N`** | `Verified / N` | Tỷ lệ phạm vi đã được **thực thi và xác minh độc lập** (thủ công hoặc tự động) trên **đúng build/commit hiện tại**. | Kết quả chạy trên build cũ trước lần sửa code gần nhất **không** còn hiệu lực là `Verified` nếu code liên quan đã đổi. |
| **`VA/A`** | `Verified-Automated / A` | Tỷ lệ test tự động (`A`) thực sự được kích hoạt và hoàn tất xác minh trên build hiện tại. | Phát hiện trường hợp "có nhiều test auto trên giấy (`A/N` cao) nhưng CI bị tắt/bỏ qua nên `VA/A` thấp". |
| **`1st-Try Pass Rate`** | `Passed_1st_Try / Executed` | Tỷ lệ case đạt ngay ở lần chạy đầu tiên (`retry = 0`). | **Không bao giờ** cộng `Flaky (Retry-Pass)` vào tử số. |
| **`Flaky Rate`** | `Retry_Pass / Executed` | Tỷ lệ case Fail lần 1 nhưng Pass sau retry. | Mọi giá trị `> 0%` ở `P1` phải hiển thị cảnh báo và có issue triage. |

## 2. Worked Numeric Example (`MiniShop` Checkout — Sprint 14)

Giả sử phạm vi đã chốt tại Human Gate gồm **`N = 20`** test case (`8 P1`, `8 P2`, `4 P3`):
- Đã thiết kế đủ: **`D = 20`** -> `D/N = 20/20 (100%)`.
- Đã tự động hóa (API + Playwright): **`A = 14`** -> `A/N = 14/20 (70%)`.
- Trên Release Candidate build `sha:9b31c0`:
  - Chạy tự động thành công và xác minh được **`12/14`** case (2 case auto bị skip do sandbox cổng thanh toán bảo trì) -> **`VA/A = 12/14 (85.7%)`**.
  - Trong 12 case auto đó: `10` case **`Passed (1st try)`**, `1` case **`Flaky (Retry-Pass)`**, `1` case **`Failed`** (1 case `P2`).
  - Thực thi thủ công xác minh được **`4/6`** case manual (2 case `P3` bị `Deferred`).
  - Tổng số case đã xác minh thực tế trên build hiện tại: **`V = 12 + 4 = 16`** -> **`V/N = 16/20 (80%)`**.

### Bảng tóm tắt trung thực (Honest Summary Table)

| Nhóm | Metric | Giá trị thực tế | Nhận xét rủi ro |
| :--- | :--- | :---: | :--- |
| **Coverage** | `D/N` (Designed) | `20/20 (100%)` | Đủ thiết kế theo RTM (`A1..A12`). |
| | `A/N` (Automated) | `14/20 (70%)` | 6 case còn lại là manual exploratory / visual. |
| | `V/N` (Verified on Build) | `16/20 (80%)` | **4 case chưa verified:** 2 `P1` blocked (sandbox bảo trì), 2 `P3` deferred. |
| | `VA/A` (Auto Executed) | `12/14 (85.7%)` | 2 auto test `P1` không thể chạy do môi trường sandbox. |
| **Execution** | `Passed (1st try)` | `14/16 (87.5%)` | 10 auto + 4 manual pass ngay lần đầu. |
| | `Flaky (Retry-Pass)` | `1/16 (6.25%)` | `TC-009` (E2E checkout) fail lần 1 do network race -> đã mở issue triage. |
| | `Failed` | `1/16 (6.25%)` | `TC-014` (`P2`) sai thông báo lỗi khi mã voucher hết hạn. |

> **Verdict cho ví dụ này:** **`BLOCKED`** (không phải `READY` hay `READY WITH RISKS`), vì có **2 case `P1` chưa được xác minh** (`V/N` của `P1` mới đạt `6/8`) do sandbox cổng thanh toán bảo trì.

## 3. Release Verdict Criteria Matrix

| Verdict | `P1` Verified (`V/N`) | `P1` 1st-Try Pass | Bug `Critical/High` mở | Điều kiện bổ sung |
| :--- | :---: | :---: | :---: | :--- |
| **`READY`** | `100%` | `100%` (0 Flaky chưa giải thích) | `0` | Residual risks ở mức thấp/chấp nhận được; cleanup hoàn tất. |
| **`READY WITH RISKS`** | `100%` | `100%` | `0` | Có bug `Medium/Low`, mục `P2/P3` bị `Deferred`, hoặc giới hạn môi trường nhỏ đã ghi nhận kèm mitigation rõ ràng. |
| **`NOT READY`** | Bất kỳ | `< 100%` (có `P1` Fail) | `>= 1` | Bất kỳ lỗi sai lệch dữ liệu/tiền tệ/bảo mật nào đều tự động gắn `NOT READY`. |
| **`BLOCKED`** | `< 100%` (có `P1` chưa verify) | N/A | Bất kỳ | Không thể kết luận chất lượng `P1` do thiếu môi trường, phụ thuộc ngoài sập, hoặc Open Question `P1` chưa chốt. |
