---
name: test-reporting
description: Generates honest, audience-tailored QA reports for Engineering Managers, Developers, and Product Managers that strictly separate coverage ratios (D/N, A/N, V/N, VA/A) from execution pass rates, surface failures and residual risks on screen 1, prohibit unmeasured efficiency claims, and enforce explicit human release sign-off. Use at the end of a ticket run, sprint, or release candidate check.
---

# Test Reporting — Honest, Evidence-Backed QA Communication

Skill này đảm bảo báo cáo kiểm thử **trung thực tuyệt đối**, không tô hồng số liệu bằng "100% Pass Rate giả tạo", và trình bày đúng mức chi tiết mà từng nhóm người đọc cần để ra quyết định.

> [!TIP]
> Xem công thức chi tiết, ví dụ tính toán thực tế (`N = 20`) và bảng tiêu chí Verdict tại [`references/coverage-metrics-contract.md`](./references/coverage-metrics-contract.md).

## 4 Non-Negotiable Honesty Rules

1. **Screen 1 = Reality First:** Màn hình đầu tiên của báo cáo **phải** hiển thị ngay: `Verdict`, `Failures / Blockers`, `Residual Risks`, và `Unverified / Deferred Gaps` — không giấu rủi ro ở cuối trang.
2. **Separate Coverage from Pass Rate:** Luôn trình bày bộ chỉ số phủ (`D/N`, `A/N`, `V/N`, `VA/A`) **tách biệt hoàn toàn** với `1st-Try Pass Rate` và `Flaky Rate`.
3. **Zero Unmeasured Claims:** Tuyệt đối không viết các tuyên bố không có số đo gốc như *"tiết kiệm 70% thời gian"*, *"tăng 5x năng suất"*, hay *"đảm bảo không còn bug"*. Nếu nêu thời lượng, chỉ ghi con số thực đo (ví dụ: `CI wall-clock duration: 4m 18s`).
4. **Human Release Sign-Off Required:** Báo cáo chỉ đưa ra **QA Recommendation (Verdict)** kèm bằng chứng; quyền quyết định Go/No-Go và ký release **luôn thuộc về con người**.

## Metric Separation Quick Contract

| Nhóm chỉ số | Chỉ số | Ý nghĩa cốt lõi |
| :--- | :--- | :--- |
| **Coverage (Độ phủ phạm vi)** | `D/N` | Tỷ lệ yêu cầu/test case trong phạm vi (`N`) đã được **Designed** (`D`). |
| | `A/N` | Tỷ lệ trong `N` đã được **Automated** (`A`). |
| | `V/N` | Tỷ lệ trong `N` đã được **Verified độc lập** trên build mục tiêu (`V`). |
| | `VA/A` | Tỷ lệ các test đã tự động hóa (`A`) thực sự được **chạy & xác minh** trên build mục tiêu (`VA`). |
| **Execution Quality (Chất lượng thực thi)** | `Passed (1st try)` | Số case Pass ngay lần chạy đầu tiên (`retry = 0`). |
| | `Flaky (Retry-Pass)` | Số case Fail lần đầu nhưng Pass khi retry — **tách riêng**, không gộp vào `1st-Try Pass`. |
| | `Failed` / `Blocked` | Số case thất bại thật hoặc bị chặn không thể xác minh. |

> [!CAUTION]
> **Anti-Vanity Metric Rule:** Nếu `V/N = 12/20 (60%)` và 12 case đó đều Pass, tuyệt đối không viết tiêu đề *"Pass Rate 100% — Sẵn sàng Release!"*. Phải ghi rõ: `Verified Coverage: 12/20 (60%) — 8 cases UNVERIFIED (trong đó 2 P1 đang BLOCKED)`.

## Audience-Tailored Report Templates

Chọn đúng góc nhìn (hoặc xuất 3 block ngắn gọn theo đối tượng):

### 1. Executive / Engineering Manager View (Decision-First)
- **Header:** Ticket / Release ID, Target Env & Build Commit SHA, **QA Verdict** (`READY` | `READY WITH RISKS` | `NOT READY` | `BLOCKED`).
- **Top Risks & Blockers (Screen 1):** Danh sách tối đa 5 mục quan trọng nhất (Failure `P1/P2`, Unverified gaps, Residual Risks + Mitigation).
- **Coverage vs Execution Table:** Bảng `D/N`, `A/N`, `V/N`, `VA/A` + `Passed (1st try)` / `Flaky` / `Failed` (tách riêng theo `P1`, `P2`, `P3`).
- **Human Release Sign-Off Block:**
  ```markdown
  ### Release Sign-Off (Human Decision Required)
  - **QA Recommendation:** READY WITH RISKS
  - **Decision:** [ ] Approved for Release  [ ] Hold / Fix Required
  - **Approver & Timestamp:** ______________________
  ```

### 2. Developer View (Actionable & Debug-Ready)
- Danh sách `Failed` & `Flaky` test cases kèm: `TC-ID`, endpoint/spec file, lệnh chạy tái hiện tối thiểu (`repro command`), **`request_id`**, link `trace.zip` / `evd.jsonl` / SQL output, và phân loại root cause (`Product Bug` / `Spec Gap` / `Test Issue` / `Env Issue`).

### 3. Product Manager View (Requirement & User Impact)
- Bảng đối chiếu trực tiếp từng Acceptance Criterion (`A1..An`) -> trạng thái (`Verified Pass` / `Fail` / `Deferred` / `Blocked`).
- Tác động thực tế tới người dùng cuối (User-facing impact) của từng lỗi hoặc hạng mục bị `Deferred`.
- Danh sách `Open Spec Gaps` cần PM chốt trước khi mở rộng phạm vi.

## Pre-Send Honesty Audit Checklist
- [ ] `Verdict`, Failures, Residual Risks và Unverified Gaps xuất hiện ngay trên màn hình đầu tiên.
- [ ] `D/N`, `A/N`, `V/N`, `VA/A` được tách riêng khỏi `1st-Try Pass Rate` và `Flaky Rate`.
- [ ] Không có số liệu ước đoán hoặc tuyên bố tiết kiệm thời gian không có nguồn đo.
- [ ] Mọi kết luận `Pass` của `P1` đều gắn liên kết bằng chứng (`evd.jsonl`, SQL log, Playwright report).
- [ ] Có khối **Human Release Sign-Off** rõ ràng ở cuối báo cáo.
