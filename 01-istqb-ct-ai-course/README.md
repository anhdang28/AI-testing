# Khóa học Tự học ISTQB CT-AI v2.0 (Certified Tester AI Testing)

> [!IMPORTANT]
> **Chuẩn hóa theo Syllabus mới nhất — ISTQB CT-AI Version 2.0**: Toàn bộ giáo trình 7 chương, từ điển song ngữ EN–VI và ngân hàng đề luyện tập trong thư mục này được biên soạn bám sát cấu trúc **ISTQB CT-AI v2.0** (40 câu hỏi | 44 điểm tối đa | Điểm đỗ 29/44 (~65%) | 60 phút + 15 phút cho thí sinh không dùng tiếng bản ngữ).

---

## Tổng quan Kỳ thi ISTQB CT-AI v2.0

| Thông số kỳ thi | Chi tiết chính thức (CT-AI v2.0) |
| :--- | :--- |
| **Tên chứng chỉ** | ISTQB® Certified Tester — AI Testing (CT-AI) v2.0 |
| **Điều kiện tiên quyết (Prerequisite)** | Chứng chỉ **ISTQB CTFL** (*Foundation Level*) |
| **Cấu trúc giáo trình** | **7 chương** tập trung 100% vào *Testing AI-based Systems* (ML, Deep Learning, GenAI/LLMs, RAG, MLOps) |
| **Số câu hỏi & Thang điểm** | **40 câu hỏi trắc nghiệm** — Tổng **44 điểm** (câu K1/K2 = 1 điểm; các câu K3 trọng tâm = 2 điểm) |
| **Điểm đạt (Passing Score)** | **29 / 44 điểm** (tối thiểu 65%) |
| **Thời gian làm bài** | **60 phút** (+15 phút bổ sung = **75 phút** nếu thi tiếng Anh không phải tiếng mẹ đẻ) |

---

## So sánh: ISTQB CT-AI v1.0 vs. CT-AI v2.0 vs. CT-GenAI v1.1

Nhiều bạn QA thường nhầm lẫn giữa các phiên bản chứng chỉ AI của ISTQB. Bảng dưới đây làm rõ **vì sao CT-AI v2.0 rút gọn từ 11 chương xuống 7 chương** và mối liên hệ với **CT-GenAI**:

| Tiêu chí so sánh | ISTQB CT-AI v1.0 *(2021)* | ISTQB CT-AI v2.0 *(Mới nhất)* | ISTQB CT-GenAI v1.1 *(Chuyên biệt)* |
| :--- | :--- | :--- | :--- |
| **Trọng tâm cốt lõi** | Kiểm thử hệ thống ML cổ điển + 1 chương ngắn *"Using AI for Testing"* | **Kiểm thử toàn diện Hệ thống AI** (*Testing AI-based Systems*) theo vòng đời ML/GenAI | **Dùng Generative AI để hỗ trợ QA** (*Testing WITH Generative AI*) |
| **Số chương** | 11 chương | **7 chương** (tinh gọn, sâu theo vòng đời: Data → Model → Development/MLOps) | 5 chương |
| **Nội dung GenAI / LLM / RAG** | Chưa có (ra đời trước làn sóng LLM) | **Tích hợp sâu**: Hallucination, Prompt Injection, RAG evaluation, AI Red Teaming | **Trọng tâm**: Prompt Engineering cho QA, LLM Agentic QA workflows, quản trị rủi ro dùng GenAI |
| **Chuẩn chất lượng & Pháp lý** | Tham chiếu sơ lược ISO 25010 | Cập nhật chuẩn **ISO/IEC 25059**, **ISO/IEC 42001** và **EU AI Act** | Tập trung AI governance, data privacy & shadow AI trong đội kiểm thử |
| **Mảng "Using AI for Testing"** | Nằm ở Chương 11 | **Đã tách ra** để chuyển giao chuyên sâu sang chứng chỉ **CT-GenAI** | Là mục tiêu chính của toàn bộ chứng chỉ |
| **Đối tượng phù hợp** | Đã lỗi thời dần khi chuyển sang v2.0 | QA/Test Engineer trực tiếp kiểm thử sản phẩm có tích hợp ML, LLM, RAG, AI Agent | Mọi QA muốn nâng năng suất thiết kế test, sinh dữ liệu và tự động hóa bằng GenAI |

---

## Bản đồ Lộ trình Khóa học (Course Roadmap)

```mermaid
flowchart LR
    G["00. Từ điển Song ngữ (85+ thuật ngữ)"] --> C1["Ch.1: Giới thiệu AI & Pháp lý (6 câu)"]
    C1 --> C2["Ch.2: Chất lượng AI & ISO 25059 (3 câu)"]
    C2 --> C3["Ch.3: Machine Learning & Metrics K3 (7 câu)"]
    C3 --> C4["Ch.4: Kiểm thử AI, LLM & RAG (7 câu)"]
    C4 --> C5["Ch.5: Kiểm thử Dữ liệu Đầu vào ML (6 câu)"]
    C5 --> C6["Ch.6: Kiểm thử Mô hình ML (9 câu)"]
    C6 --> C7["Ch.7: Kiểm thử Phát triển & MLOps (2 câu)"]
    C7 --> M["08. Ôn thi & Đề mẫu 40 câu / 44 điểm"]
```

---

## Giáo trình chi tiết 7 Chương & Phân bổ Điểm thi

| Tài liệu / Chương | Nội dung trọng tâm (CT-AI v2.0) | Số câu thi | Tỷ trọng | Cấp độ trọng tâm |
| :--- | :--- | :---: | :---: | :---: |
| [00. Từ điển Thuật ngữ Song ngữ EN–VI](./00-tu-vung-song-ngu-ct-ai.md) | 85+ thuật ngữ chuẩn ISTQB CT-AI v2.0 & GenAI QA kèm ví dụ thực tế | Tham chiếu | — | K1–K3 |
| [Chương 1: Giới thiệu về Trí tuệ Nhân tạo](./01-chuong-1-gioi-thieu-ve-ai.md) | AI vs. Deterministic, Narrow/General/Super AI, Symbolic/ML/DL/LLM, Phần cứng, Cloud/Edge, EU AI Act, ISO 42001 | **6 câu** | 15.0% | K1–K2 |
| [Chương 2: Đặc tính Chất lượng Hệ thống AI](./02-chuong-2-dac-tinh-chat-luong-he-thong-ai.md) | ISO/IEC 25059, Robustness, Adaptability, Autonomy, Bias & Fairness, Transparency/Explainability/Interpretability, Safety | **3 câu** | 7.5% | K1–K2 |
| [Chương 3: Machine Learning](./03-chuong-3-machine-learning.md) | Supervised/Unsupervised/RL, Workflow, Transfer/Fine-tuning/RAG, Data Split & Leakage, NN Coverage, **Metrics K3 (Confusion Matrix, F1, ROC-AUC, MSE/MAE)** | **7 câu** | 17.5% | K1–K3 |
| [Chương 4: Kiểm thử Hệ thống AI](./04-chuong-4-kiem-thu-he-thong-ai.md) | Locked vs. Adaptive, Non-determinism & Test Oracle, **Testing GenAI/LLM/RAG**, AI Red Teaming, Exploratory Tours, Pairwise, Test Levels | **7 câu** | 17.5% | K1–K3 |
| [Chương 5: Kiểm thử Dữ liệu Đầu vào cho ML](./05-chuong-5-kiem-thu-du-lieu-dau-vao.md) | Chất lượng dữ liệu, mất cân bằng lớp, nhãn sai, Data Pipeline Testing, kiểm thử Bias & Data Drift trong dữ liệu đầu vào | **6 câu** | 15.0% | K2–K3 |
| [Chương 6: Kiểm thử Mô hình ML](./06-chuong-6-kiem-thu-mo-hinh-ml.md) | **Trọng số cao nhất!** Đánh giá sâu mô hình, Metamorphic Testing, Adversarial Testing, Slice Testing, A/B & Back-to-Back Testing | **9 câu** | 22.5% | K2–K3 |
| [Chương 7: Kiểm thử Phát triển Hệ thống ML](./07-chuong-7-kiem-thu-phat-trien-he-thong-ml.md) | MLOps, CI/CD/CT, Shadow/Canary Deployment, Training-Serving Skew, Continuous Monitoring & Model Decay | **2 câu** | 5.0% | K1–K2 |
| [08. Ôn thi & Đề mẫu CT-AI v2.0](./08-on-thi-va-de-mau/README.md) | Bảng công thức tóm tắt (*Cheat Sheet*), chiến thuật làm bài 75 phút và **Đề thi thử hoàn chỉnh chuẩn 40 câu / 44 điểm** | **40 câu** | **100%** | **K1–K3** |

---

## Lộ trình Tự học 6 Tuần (8–10 giờ / tuần)

| Tuần | Mục tiêu học tập | Tài liệu chính | Hoạt động thực hành & Đầu ra |
| :---: | :--- | :--- | :--- |
| **Tuần 1** | Xây nền tảng AI, kiến trúc & đặc tính chất lượng ISO 25059 | [Từ điển 00](./00-tu-vung-song-ngu-ct-ai.md), [Chương 1](./01-chuong-1-gioi-thieu-ve-ai.md), [Chương 2](./02-chuong-2-dac-tinh-chat-luong-he-thong-ai.md) | Đọc kỹ bảng phân biệt thuật ngữ; hoàn thành 12 câu hỏi cuối Chương 1–2 đạt ≥ 85% |
| **Tuần 2** | Làm chủ Machine Learning & thành thạo tính toán K3 | [Chương 3](./03-chuong-3-machine-learning.md) | Tự giải tay không cần tra cứu các công thức Confusion Matrix, Precision, Recall, Specificity, F1, MSE/MAE; hoàn thành 8 câu luyện tập |
| **Tuần 3** | Chinh phục Kiểm thử Hệ thống AI, LLM, RAG & Red Teaming | [Chương 4](./04-chuong-4-kiem-thu-he-thong-ai.md) | Vẽ lại sơ đồ chẩn đoán 2 tầng RAG (*Retrieval vs. Generation*); thiết kế bảng Pairwise và bộ kịch bản Red Teaming; làm 7 câu luyện tập |
| **Tuần 4** | Đi sâu Kiểm thử Dữ liệu Đầu vào ML (Data Quality & Bias) | [Chương 5](./05-chuong-5-kiem-thu-du-lieu-dau-vao.md) | Lập checklist phát hiện *Data Leakage*, *Class Imbalance*, *Label Noise*; hoàn thành bài tập cuối Chương 5 |
| **Tuần 5** | Đột phá chương nặng điểm nhất: Kiểm thử Mô hình & MLOps | [Chương 6](./06-chuong-6-kiem-thu-mo-hinh-ml.md), [Chương 7](./07-chuong-7-kiem-thu-phat-trien-he-thong-ml.md) | Tập trung 11 câu trọng tâm (27.5% đề thi); luyện áp dụng Metamorphic, Adversarial & chiến lược Canary/Shadow |
| **Tuần 6** | Tổng ôn & Thi thử bấm giờ chuẩn kỳ thi thật | [08. Ôn thi & Đề mẫu](./08-on-thi-va-de-mau/README.md) | Làm đề thi thử 40 câu / 44 điểm trong đúng 60–75 phút; rà soát mọi câu sai và đạt mục tiêu an toàn **≥ 34/44 điểm** trước khi đăng ký thi thật |

---

> [!TIP]
> **Lời khuyên cho QA thi bằng tiếng Anh**: Hãy luôn đối chiếu các khái niệm tiếng Việt trong từng chương với thuật ngữ tiếng Anh gốc in đậm trong [Từ điển Song ngữ EN–VI](./00-tu-vung-song-ngu-ct-ai.md). Khi làm bài thi chính thức, bạn nên giải quyết nhanh các câu K1–K2 trước (khoảng 1 phút/câu) và dành 2–3 phút cẩn thận kiểm tra lại phép chia tử số/mẫu số cho các câu tính toán **K3** (2 điểm/câu).

---

[← Quay về Trang chủ Kho tài liệu AI-Testing](../README.md) | [Bắt đầu ngay: 00. Từ điển Song ngữ EN–VI →](./00-tu-vung-song-ngu-ct-ai.md)
