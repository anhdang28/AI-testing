# Trung tâm Ôn thi & Đề mẫu ISTQB CT-AI v2.0

> **Điều hướng:** [Về Mục lục Khóa học](../README.md) | [Chương 5](../05-chuong-5-kiem-thu-du-lieu-dau-vao.md) | [Chương 6](../06-chuong-6-kiem-thu-mo-hinh-ml.md) | [Chương 7](../07-chuong-7-kiem-thu-phat-trien-he-thong-ml.md) | **Trung tâm Ôn thi**

---

## 1. Tài liệu trong Thư mục Ôn thi

| Tài liệu | Mục đích sử dụng | Thời lượng khuyến nghị |
| :--- | :--- | :--- |
| [**Cheatsheet ISTQB CT-AI v2.0**](./cheatsheet-ct-ai-v2.md) | Tổng hợp cô đọng công thức Confusion Matrix, mẹo tính nhẩm, bản đồ ISO/IEC 25059 vs 25010, bảng so sánh Drift/Deployment và **Top 15 Bẫy đề thi hay gặp**. | 20–30 phút đọc lại mỗi ngày trong 3 ngày cuối |
| [**Đề thi Thử số 01 (Mock Exam 01)**](./mock-exam-01.md) | Đề thi chuẩn 40 câu / **44 điểm** (36 câu × 1đ + 4 câu K3 × 2đ), bấm giờ nghiêm túc như thi thật kèm đáp án & giải thích chi tiết từng câu. | 75 phút làm bài + 45 phút tự chấm & phân tích lỗi |
| [**Đề thi Thử số 02 (Mock Exam 02)**](./mock-exam-02.md) | Đề thi chuẩn 40 câu / **44 điểm** hoàn toàn độc lập với Đề 01, tăng cường kịch bản K3 tính toán, Metamorphic, RAG, Drift & MLOps kèm giải thích lý do đúng/sai từng phương án. | 75 phút làm bài + 45 phút tự chấm & rà soát lỗ hổng |

---

## 2. Cấu trúc Đề thi Chuẩn ISTQB CT-AI Syllabus v2.0 (Exam Blueprint)

| Thông số bài thi | Quy định chính thức (ISTQB CT-AI v2.0) | Lưu ý thực chiến |
| :--- | :--- | :--- |
| **Tổng số câu hỏi** | **40 câu** trắc nghiệm (Multiple Choice) | Không trừ điểm câu trả lời sai $\Rightarrow$ **Tuyệt đối không bỏ trống câu nào!** |
| **Cơ cấu điểm số** | **Tổng 44 điểm** = `36 câu × 1 điểm` + `4 câu K3 × 2 điểm` | **4 câu 2 điểm** chiếm tới **18.2%** tổng điểm! Sai 2 câu này tương đương mất 4 câu 1 điểm. |
| **Điểm đạt (Pass Score)** | **$\ge$ 65%** $\Rightarrow$ **Tối thiểu 29 / 44 điểm** (`65.91%`) | Lưu ý: `28 / 44 = 63.64%` là **CHƯA ĐẠT**. Đặt mục tiêu luyện thi thử luôn đạt $\ge 35/44$ (`~80%`). |
| **Thời gian làm bài** | **60 phút** (bản ngữ) + **15 phút** (Non-native English) = **75 phút** | Thí sinh Việt Nam thi đề tiếng Anh nhớ chọn quyền hưởng **+25% extra time (75 phút)** khi đăng ký! |
| **Hình thức thi** | Trắc nghiệm trên máy tính (tại trung tâm Pearson VUE / iSQI / Brightest / VNTest hoặc thi Online Proctored) | Được cấp bảng nháp (*whiteboard*) và máy tính đơn giản tích hợp (tùy đơn vị tổ chức, nhưng nên tập tính nhẩm phân số nhanh). |

### Phân bổ Trọng số Đề thi theo 7 Chương (CT-AI v2.0)

| Chương | Nội dung trọng tâm | Số câu dự kiến | Trọng số điểm |
| :--- | :--- | :---: | :---: |
| **Chương 1** | Introduction to AI (Định nghĩa, phân loại, AI Effect, Stack, ISO/IEC 25059, EU AI Act) | 4–5 câu | ~4–5 điểm |
| **Chương 2** | Quality Characteristics for AI-Based Systems (Adaptability, Autonomy, Evolution, Bias, Explainability, Safety, Side Effects) | 5–6 câu | ~5–6 điểm |
| **Chương 3** | Machine Learning Overview (Supervised/Unsupervised/RL/LLM, Workflow, **Confusion Matrix & Metrics**) | 7–8 câu | ~9–10 điểm *(có câu 2đ)* |
| **Chương 4** | Testing AI-Based Systems (Locked vs Adaptive, Test Oracle Problem, Pseudo-oracles/Differential, Statistical Testing, Testing GenAI/LLMs, Red Teaming, Exploratory/Pairwise) | 4–5 câu | ~4–5 điểm |
| **Chương 5** | Input Data Testing (Data Quality Attributes, 6 loại Bias, IAA, Data Leakage, ETL/Schema/PII) | 6 câu | ~6–7 điểm *(có thể có câu 2đ)* |
| **Chương 6** | Model Testing (Learning Curves, Threshold, **Metamorphic Testing**, Perturbation/Adversarial, Slices, SHAP/LIME) | 6–7 câu | ~7–8 điểm *(có câu 2đ)* |
| **Chương 7** | ML Development Testing (Integration Skew, Fine-tuning Regression, **RAG**, **Data vs Concept Drift**, Shadow/Canary/A-B/Blue-Green, MLOps) | 6–7 câu | ~6–7 điểm *(có câu 2đ)* |
| **Tổng cộng** | **7 Chương chuẩn CT-AI v2.0** | **40 câu** | **44 điểm** |

---

## 3. Chiến lược Phân bổ Thời gian 75 Phút (Time-Allocation Strategy)

```mermaid
flowchart LR
    A["Phút 0-35: Vòng 1 (36 câu 1 điểm)"] --> B["Phút 35-55: Vòng 2 (4 câu K3 - 2 điểm)"]
    B --> C["Phút 55-68: Vòng 3 (Xử lý các câu Flagged)"]
    C --> D["Phút 68-75: Vòng 4 (Kiểm tra 40/40 đã điền & rà lại phép tính)"]
```

| Giai đoạn | Thời lượng | Mục tiêu & Chiến thuật |
| :--- | :---: | :--- |
| **Vòng 1: Quét nhanh câu K1/K2 (1 điểm)** | **35 phút** *(~1 phút/câu)* | Đọc kỹ từ khóa phủ định (`NOT`, `LEAST`, `EXCEPT`). Câu nào chắc chắn chọn ngay; câu tính toán dài hoặc phân vân giữa 2 đáp án thì chọn tạm phương án nghi ngờ nhất, bấm **Flag (Đánh dấu)** rồi đi tiếp ngay — **không sa lầy quá 90 giây/câu**. |
| **Vòng 2: Chinh phục 4 câu K3 (2 điểm)** | **20 phút** *(~5 phút/câu)* | Đây là các câu tính toán Confusion Matrix / F1 / Precision-Recall, thiết kế Metamorphic Relation, phân tích kịch bản Data Leakage hoặc chiến lược RAG/Deployment. **Viết rõ công thức ra nháp và kiểm tra lại phép chia 2 lần!** |
| **Vòng 3: Gỡ các câu đã Flag** | **13 phút** | Dùng phương pháp loại trừ (*Elimination*): gạch bỏ 2 phương án sai hiển nhiên, sau đó so sánh từ khóa chính xác theo ISTQB Glossary ở 2 phương án còn lại. |
| **Vòng 4: Chốt sổ an toàn** | **7 phút** | Kiểm tra lại bảng tổng quan để chắc chắn **40/40 câu đều đã có đáp án**, soát lại dấu phẩy thập phân ở câu tính toán. Chỉ đổi đáp án khi phát hiện lỗi đọc nhầm đề rõ ràng. |

> [!IMPORTANT]
> **Quy tắc vàng với câu hỏi K3 (2 điểm):**
> Trong đề thi thật ISTQB, câu 2 điểm có thể là dạng **Chọn 1 đáp án đúng trong 4** (kịch bản tính toán nhiều bước) hoặc **Chọn 2 đáp án đúng trong 5** (*Pick 2 of 5*). Đọc thật kỹ yêu cầu đề bài xem đề hỏi *"Select ONE option"* hay *"Select TWO options"*!

---

## 4. Checklist Trước Ngày Thi (Pre-Exam Day Checklist)

- [ ] **Hoàn thành đủ 7 Chương lý thuyết** và làm toàn bộ 42 câu luyện tập cuối chương.
- [ ] **Thuộc lòng không cần tra bảng** 6 công thức Confusion Matrix (*Accuracy, Precision, Recall, Specificity, FPR, F1-score*) và mối quan hệ khi thay đổi *Decision Threshold*.
- [ ] **Đọc thuộc [Cheatsheet CT-AI v2.0](./cheatsheet-ct-ai-v2.md)**, đặc biệt phần **Top 15 Bẫy đề thi hay gặp**.
- [ ] **Làm [Mock Exam 01](./mock-exam-01.md)** bấm giờ đúng 75 phút (không mở tài liệu) $\rightarrow$ Đạt tối thiểu **32/44 điểm**; ghi chú mọi câu làm sai hoặc đoán may.
- [ ] **Ôn lại các chương yếu**, sau đó làm **[Mock Exam 02](./mock-exam-02.md)** bấm giờ đúng 75 phút $\rightarrow$ Mục tiêu đạt **$\ge$ 35/44 điểm** (`~80%`).
- [ ] **Kiểm tra thủ tục thi (Online / Test Center):** Giấy tờ tùy thân (CCCD/Hộ chiếu trùng khớp 100% tên đăng ký không dấu), kiểm tra webcam/mic/mạng ổn định trước 24 giờ, xác nhận đã kích hoạt **+15 phút Non-native English**.
- [ ] **Ngủ đủ 7–8 tiếng** trước ngày thi — đề ISTQB có rất nhiều bẫy câu chữ tinh vi, đầu óc tỉnh táo giúp bạn tránh mất oan 4–6 điểm!

---

> **Bắt đầu ôn tập ngay:** [Mở Cheatsheet CT-AI v2.0](./cheatsheet-ct-ai-v2.md) | [Làm Mock Exam 01](./mock-exam-01.md) | [Làm Mock Exam 02](./mock-exam-02.md)
