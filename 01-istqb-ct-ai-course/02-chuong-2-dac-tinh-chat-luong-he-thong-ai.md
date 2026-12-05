# Chương 2: Đặc tính Chất lượng cho Hệ thống AI (Quality Characteristics for AI-Based Systems)

> [!NOTE]
> **Trọng số đề thi ISTQB CT-AI v2.0**: **3 câu hỏi (~7.5% đề thi)** — tập trung vào cấp độ **K1–K2**, nhưng các khái niệm cốt lõi của chương này (như *Robustness, Fairness, Explainability, Autonomy, Safety*) là nền tảng trực tiếp để thiết kế chiến lược kiểm thử ở Chương 4, 5 và 6.

---

## Mục tiêu học tập (Learning Objectives)

Sau khi hoàn thành Chương 2, bạn sẽ nắm vững:
- **AI-2.1 (K2)**: Hiểu cách **ISO/IEC 25059** mở rộng mô hình chất lượng phần mềm **ISO/IEC 25010** để giải quyết đặc thù của hệ thống dựa trên AI.
- **AI-2.2 (K2)**: Phân biệt và xây dựng tiêu chí kiểm thử cho các đặc tính chất lượng AI trọng yếu: *Functional Correctness (probabilistic)*, *Robustness*, *Flexibility/Adaptability*, *Autonomy*, *Evolution*, *Side Effects*.
- **AI-2.3 (K2)**: Phân biệt rõ **Bias vs. Fairness** và bộ ba **Transparency – Explainability – Interpretability**.
- **AI-2.4 (K2)**: Đánh giá rủi ro về **An toàn chức năng (Safety)**, **Khả năng kiểm soát (Controllability)**, **Đạo đức (Ethics)** và **Trách nhiệm giải trình (Accountability)** trên hệ thống AI.

---

## 2.1. Chuẩn ISO/IEC 25059 — Mở rộng ISO/IEC 25010 cho Hệ thống AI

Mô hình chất lượng truyền thống **ISO/IEC 25010** định nghĩa 8 đặc tính chất lượng sản phẩm (*Functional Suitability, Performance Efficiency, Compatibility, Usability, Reliability, Security, Maintainability, Portability*). Tuy nhiên, các đặc tính này chưa phản ánh đủ những hành vi mới của AI như **tự thích nghi, tính giải thích được, rủi ro thiên lệch xã hội hay khả năng con người can thiệp**.

Vì vậy, **ISO/IEC 25059** ra đời như một bản mở rộng chuyên biệt cho hệ thống AI (*AI System Quality Model*), bổ sung các đặc tính con mới ở cả hai lớp: **Product Quality** và **Quality in Use**.

```mermaid
flowchart TD
    Root["ISO/IEC 25059 - Mô hình Chất lượng Hệ thống AI"]
    Root --> PQ["Product Quality (Mở rộng từ ISO/IEC 25010)"]
    Root --> QiU["Quality in Use (Chất lượng trong vận hành thực tế)"]

    PQ --> FS["Functional Suitability -> + Functional Adaptability"]
    PQ --> US["Interaction Capability / Usability -> + User Controllability & Transparency"]
    PQ --> RL["Reliability -> + Robustness & Predictability"]
    PQ --> SC["Security -> + Intervenability & Adversarial Resilience"]

    QiU --> EF["Effectiveness & Efficiency (Hiệu quả cộng tác Người - AI)"]
    QiU --> FR["Freedom from Risk -> + Societal & Ethical Risk Mitigation"]
    QiU --> TR["Trustworthiness -> Explainability, Fairness, Accountability"]
```

---

## 2.2. Các Đặc tính Chất lượng Cốt lõi của Hệ thống AI

### 1. Functional Correctness (Độ đúng chức năng mang tính xác suất)

Với phần mềm truyền thống, hàm tính giảm giá `MiniShop` sai 1 đơn hàng trong 10.000 đơn đã là lỗi nghiêm trọng (*defect*). Ngược lại, một mô hình AI phân loại gian lận của `Wallet ABC` gần như **không bao giờ đạt độ chính xác 100% trên dữ liệu thế giới thực**.

Do đó, tiêu chí chấp nhận (*Acceptance Criteria*) cho độ đúng chức năng AI phải được định nghĩa dưới dạng **ngưỡng thống kê gắn với ngữ cảnh nghiệp vụ**:
- Ví dụ: Mô hình phát hiện gian lận `Wallet ABC` phải đạt **Recall ≥ 92%** (không bỏ lọt giao dịch trộm thẻ) đồng thời giữ **False Positive Rate ≤ 1.5%** (không khóa nhầm quá nhiều khách hàng hợp lệ) trên tập kiểm thử đại diện theo phân khúc giao dịch.

### 2. Robustness (Độ bền vững)

**Robustness** đo khả năng hệ thống AI duy trì hiệu năng ổn định khi gặp:
- **Nhiễu tự nhiên (*Natural Noise*)**: Khách hàng gõ sai chính tả trong `MiniShop SupportBot` (*"tra hangf bi loix"*), ảnh chụp sản phẩm bị mờ/ngược sáng.
- **Dữ liệu ngoài phân phối (*Out-of-Distribution — OOD*)**: Dữ liệu mang giá trị cực đoan chưa từng xuất hiện trong tập huấn luyện.
- **Nhiễu đối kháng (*Adversarial Perturbations*)**: Đầu vào được chỉnh sửa có chủ đích để đánh lừa mô hình.

> [!TIP]
> **Mẹo kiểm thử Robustness cho QA**: Luôn bổ sung các test case *perturbed inputs* (gõ sai chính tả, pha trộn tiếng Việt – tiếng Anh, bỏ dấu, ảnh xoay nhẹ 15°, trường dữ liệu thiếu/null) để xem mô hình có suy giảm êm ái (*graceful degradation*) hay đổ vỡ hoàn toàn (*catastrophic failure*).

### 3. Flexibility & Adaptability (Tính linh hoạt & Khả năng thích nghi)

- **Flexibility**: Khả năng hệ thống vận hành tốt khi bối cảnh sử dụng mở rộng (ví dụ: `MiniShop` mở rộng thêm ngành hàng mới hoặc thị trường quốc tế).
- **Functional Adaptability**: Khả năng hệ thống AI tự điều chỉnh hoặc dễ dàng tái huấn luyện/tinh chỉnh (*fine-tune / RAG update*) để thích ứng với sự thay đổi của dữ liệu và môi trường nghiệp vụ.

### 4. Autonomy & Controllability (Tính tự chủ & Khả năng kiểm soát)

Mức độ tự chủ (*Autonomy*) của AI thường chia theo phổ giám sát của con người:

| Mô hình giám sát | Ý nghĩa | Ví dụ thực tế tại `MiniShop` / `Wallet ABC` |
| :--- | :--- | :--- |
| **Human-in-the-Loop (HITL)** | AI đề xuất, **con người bắt buộc duyệt** trước khi hành động có hiệu lực | AI gợi ý khóa vĩnh viễn tài khoản nghi rửa tiền; chuyên viên rủi ro phải nhấn xác nhận |
| **Human-on-the-Loop (HOTL)** | AI tự động hành động trong ngưỡng an toàn; con người giám sát dashboard và **có quyền ghi đè (*override*)** | Hệ thống tự tạm giữ giao dịch nghi ngờ > 20 triệu đồng và gửi cảnh báo cho đội trực 24/7 |
| **Human-out-of-the-Loop (HOOTL)** | AI tự ra quyết định và thực thi hoàn toàn không cần can thiệp tức thời | Thuật toán xếp hạng sản phẩm gợi ý trên trang chủ `MiniShop` |

> [!WARNING]
> **Nguyên tắc vàng về Controllability**: Hệ thống AI có mức tự chủ càng cao và tác động rủi ro càng lớn thì QA càng phải kiểm thử kỹ **cơ chế ngắt khẩn cấp (*Kill Switch / Circuit Breaker*)**, **cơ chế hoàn tác (*Rollback*)**, và **luồng chuyển tiếp về con người (*Human Escalation*)**.

### 5. Evolution (Tiến hóa / Tự học) & Side Effects (Tác dụng phụ)

- **Evolution**: Một số hệ thống AI dạng **Adaptive (Self-learning)** liên tục cập nhật trọng số dựa trên tương tác mới của người dùng. Rủi ro lớn nhất là AI "học cái xấu" từ dữ liệu rác hoặc bị kẻ xấu thao túng (*feedback loop poisoning*).
- **Side Effects & Reward Hacking**: Xảy ra khi AI tối ưu đúng hàm mục tiêu toán học được giao nhưng lại gây hậu quả kinh doanh ngoài ý muốn.
  - *Ví dụ tại `MiniShop`*: Nếu hàm mục tiêu của mô hình gợi ý chỉ tối ưu **Click-Through Rate (CTR)** mà bỏ qua tỷ lệ trả hàng (*Return Rate*), AI sẽ đẩy mạnh các sản phẩm ảnh đẹp giật gân nhưng chất lượng kém — CTR tăng nhưng khách hàng mất niềm tin và trả hàng hàng loạt!

---

## 2.3. Thiên lệch (Bias) & Tính công bằng (Fairness)

**Algorithmic Bias (Thiên lệch thuật toán)** là sai lệch có hệ thống gây bất lợi lặp đi lặp lại cho một nhóm người dùng theo các thuộc tính nhạy cảm (*protected attributes*) như giới tính, độ tuổi, vùng miền, khuyết tật.

### Bốn nguồn gốc gây Bias phổ biến QA cần kiểm tra

| Nguồn gốc Bias | Bản chất | Ví dụ thực tế |
| :--- | :--- | :--- |
| **Historical Bias** *(Thiên lệch lịch sử)* | Dữ liệu quá khứ phản ánh định kiến xã hội cũ | Hồ sơ duyệt tín dụng lịch sử của `Wallet ABC` từng ưu ái nhóm thu nhập cố định ở thành phố lớn |
| **Sampling / Selection Bias** *(Thiên lệch chọn mẫu)* | Tập dữ liệu huấn luyện không đại diện cho toàn bộ người dùng thực tế | Huấn luyện nhận diện giọng nói `MiniShop` chỉ dùng giọng miền Bắc, khiến khách hàng miền Nam/Trung nhận diện sai nhiều |
| **Measurement / Labeling Bias** *(Thiên lệch đo lường/gán nhãn)* | Cách định nghĩa nhãn hoặc người gán nhãn mang tính chủ quan | Hai đội gán nhãn đánh giá khác nhau về mức độ "ngôn từ xúc phạm" trong bình luận sản phẩm |
| **Algorithmic / Aggregation Bias** *(Thiên lệch thuật toán)* | Dùng một mô hình chung cho nhiều phân khúc có đặc trưng rất khác nhau | Dùng chung một ngưỡng chống gian lận cho cả khách hàng VIP lâu năm và tài khoản mới lập 1 giờ |

### Đo lường Fairness (Tính công bằng)

QA thường kiểm thử Fairness bằng kỹ thuật **Slice-based Evaluation** (đánh giá phân tách theo từng nhóm người dùng) kết hợp các tiêu chí:
- **Demographic Parity**: Tỷ lệ nhận kết quả tích cực (ví dụ: được duyệt hạn mức) giữa các nhóm nhân khẩu học không chênh lệch quá ngưỡng cho phép.
- **Equalized Odds**: Tỷ lệ *True Positive Rate* và *False Positive Rate* tương đương giữa các nhóm (tránh việc nhóm A bị khóa nhầm tài khoản nhiều gấp 3 lần nhóm B).

---

## 2.4. Bộ ba Dễ nhầm khi đi thi: Transparency – Explainability – Interpretability

Đây là cụm thuật ngữ **rất hay xuất hiện trong câu hỏi K2 của ISTQB CT-AI v2.0**:

| Thuật ngữ | Câu hỏi cốt lõi | Bản chất & Ví dụ minh họa |
| :--- | :--- | :--- |
| **Transparency** *(Tính minh bạch)* | *"Người dùng có biết rõ hệ thống này dùng AI, huấn luyện ra sao và có giới hạn gì không?"* | Công bố tài liệu *Model Card*, thông báo rõ `MiniShop SupportBot` là trợ lý AI, liệt kê dữ liệu nào bị thu thập và phạm vi miễn trừ trách nhiệm. |
| **Interpretability** *(Khả năng diễn giải nội tại)* | *"Con người có thể nhìn trực tiếp vào cấu trúc bên trong mô hình để hiểu cơ chế hoạt động không?"* | Thuộc tính **nội tại** của kiến trúc mô hình. *Decision Tree* hoặc *Linear Regression* có interpretability cao; *Deep Neural Network* hàng tỷ tham số có interpretability rất thấp. |
| **Explainability** *(Khả năng giải thích quyết định)* | *"Tại sao AI lại đưa ra quyết định cụ thể này cho trường hợp X?"* | Cung cấp lý do dễ hiểu cho từng dự đoán cụ thể (thường dùng kỹ thuật hậu kiểm như **SHAP**, **LIME**, hoặc *Counterfactual Explanation*): *"Giao dịch `Wallet ABC` bị từ chối do: (1) Thiết bị lạ, (2) Địa điểm cách giao dịch trước 1.200km trong 10 phút, (3) Giá trị gấp 8 lần mức trung bình."* |

> [!IMPORTANT]
> **Mẹo phân biệt nhanh để nhớ khi đi thi**:
> - **Interpretability** = *Hiểu cỗ máy bên trong hoạt động thế nào* (White-box understanding).
> - **Explainability** = *Giải thích lý do của một kết quả cụ thể cho con người hiểu* (Why this prediction?).
> - **Transparency** = *Công khai minh bạch về sự hiện diện, mục đích, nguồn dữ liệu và giới hạn của hệ thống AI* (Openness & Disclosure).

---

## 2.5. An toàn chức năng (Safety), Đạo đức (Ethics) & Trách nhiệm giải trình (Accountability)

- **Functional Safety (An toàn chức năng)**: Đặc biệt quan trọng trong hệ thống *Safety-Critical* (xe tự hành, thiết bị y tế chẩn đoán, robot công nghiệp, giao dịch tài chính giá trị lớn). Vì thành phần AI có tính xác suất, kiến trúc an toàn thường bọc thành phần AI bên trong một **lớp giám sát tất định (*Safety Envelope / Deterministic Guardrail*)** — ví dụ: dù LLM đề xuất hoàn tiền 100 triệu đồng cho khách hàng `MiniShop`, lớp nghiệp vụ tất định vẫn chặn giao dịch nếu vượt trần 2 triệu đồng chưa có quản lý phê duyệt.
- **Ethics (Đạo đức AI)**: Đảm bảo hệ thống tôn trọng quyền riêng tư (*Privacy*), không thao túng hành vi người dùng, không phát tán thông tin sai lệch hoặc nội dung độc hại.
- **Accountability (Trách nhiệm giải trình)**: Phải luôn xác định rõ **tổ chức/con người nào chịu trách nhiệm pháp lý và vận hành** khi AI gây sai sót (AI không phải là chủ thể pháp lý). Điều này đòi hỏi hệ thống lưu vết kiểm toán đầy đủ (*Audit Logging*): phiên bản mô hình, phiên bản prompt, dữ liệu đầu vào, đầu ra và người phê duyệt.

---

## Tóm tắt & Lưu ý đi thi (Exam Summary)

> [!CAUTION]
> **4 điểm trọng tâm hay ra đề thi ở Chương 2**:
> 1. **ISO/IEC 25059** mở rộng ISO/IEC 25010 bằng các đặc tính riêng cho AI (*Functional Adaptability, Transparency, User Controllability, Robustness, Societal & Ethical Risk Mitigation*).
> 2. Phân biệt rạch ròi **Transparency** (minh bạch sự hiện diện & thông tin hệ thống), **Interpretability** (hiểu cấu trúc nội tại của mô hình) và **Explainability** (giải thích nguyên nhân của một dự đoán cụ thể).
> 3. **Bias không chỉ đến từ thuật toán** — phần lớn bắt nguồn từ *dữ liệu lịch sử*, *chọn mẫu lệch* hoặc *nhãn chủ quan*.
> 4. Khi một thành phần AI có tính tự chủ cao được đặt trong ngữ cảnh rủi ro cao, cần kết hợp **Human-in-the-Loop / Kill Switch** và **Deterministic Guardrails** để đảm bảo an toàn chức năng.

---

## Bài tập luyện tập Chương 2 (6 câu hỏi K1–K2)

### Câu 1 (K1)
Tiêu chuẩn quốc tế nào mở rộng mô hình chất lượng phần mềm **ISO/IEC 25010** để bổ sung các đặc tính chất lượng chuyên biệt cho hệ thống dựa trên AI?
- A. ISO/IEC 25059.
- B. ISO/IEC 27001.
- C. ISO/IEC 12207.
- D. ISTQB CTFL v4.0.

### Câu 2 (K2)
Một hệ thống chấm điểm tín dụng của `Wallet ABC` sử dụng mạng nơ-ron sâu (*Deep Neural Network*). Khi từ chối khoản vay của một khách hàng, hệ thống sử dụng công cụ **SHAP** để hiển thị 3 yếu tố chính ảnh hưởng lớn nhất tới quyết định từ chối đó cho nhân viên tư vấn. Đặc tính chất lượng nào đang được đáp ứng trực tiếp nhất?
- A. Interpretability (Khả năng diễn giải nội tại của kiến trúc mạng).
- B. Explainability (Khả năng giải thích cho một quyết định cụ thể).
- C. Functional Adaptability (Khả năng tự thích nghi).
- D. Autonomy (Tính tự chủ hoàn toàn).

### Câu 3 (K2)
Đội QA phát hiện mô hình gợi ý sản phẩm của `MiniShop` tăng mạnh lượt nhấp chuột (*CTR +25%*) sau khi tối ưu hàm phần thưởng, nhưng tỷ lệ hoàn trả hàng hóa vì kém chất lượng cũng tăng gấp 3 lần do mô hình liên tục đẩy các sản phẩm có ảnh minh họa gây hiểu nhầm. Hiện tượng này là ví dụ điển hình của vấn đề nào trong kiểm thử chất lượng AI?
- A. Underfitting.
- B. Side Effects / Reward Hacking (Tác dụng phụ ngoài ý muốn từ hàm mục tiêu).
- C. Sampling Bias.
- D. Hardware Quantization Error.

### Câu 4 (K2)
Mô hình nhận diện giọng nói trong tính năng tìm kiếm sản phẩm của `MiniShop` đạt độ chính xác 96% trên tập dữ liệu kiểm thử nội bộ (chủ yếu ghi âm từ nhân viên văn phòng ở thành phố lớn trong phòng yên tĩnh), nhưng khi phát hành thực tế cho khách hàng sử dụng nhiều phương ngữ vùng miền và trong môi trường ồn ào, độ chính xác tụt xuống còn 64%. Hai vấn đề chất lượng nào thể hiện rõ nhất ở đây?
- A. Sampling Bias (Thiên lệch chọn mẫu) và thiếu Robustness (Độ bền vững trước nhiễu).
- B. Thiếu Transparency và thiếu Autonomy.
- C. Quá nhiều Explainability và thiếu Interpretability.
- D. Data Leakage và vi phạm EU AI Act mức Unacceptable Risk.

### Câu 5 (K2)
Để đảm bảo **An toàn chức năng (Functional Safety)** khi tích hợp `MiniShop SupportBot` (dùng LLM) vào quy trình hỗ trợ hoàn tiền tự động, biện pháp kiến trúc nào sau đây là phù hợp và hiệu quả nhất?
- A. Chỉ viết thêm câu lệnh *"Hãy thật cẩn thận và không bao giờ hoàn tiền sai"* vào System Prompt.
- B. Bọc thành phần LLM bằng lớp kiểm soát tất định (*Deterministic Guardrail*) giới hạn mức hoàn tiền tự động tối đa và yêu cầu cơ chế phê duyệt con người (*Human-in-the-Loop*) cho mọi yêu cầu vượt ngưỡng.
- C. Tắt toàn bộ ghi nhật ký (*audit logs*) để tăng tốc độ phản hồi của LLM.
- D. Cho phép mô hình tự học trực tiếp từ mọi tin nhắn khách hàng gửi lên theo thời gian thực.

### Câu 6 (K1)
Phát biểu nào sau đây phản ánh **đúng** cách định nghĩa tiêu chí chấp nhận cho đặc tính **Functional Correctness** của một hệ thống phân loại AI?
- A. Mọi mô hình AI chỉ được phát hành khi đạt Accuracy đúng 100% trên mọi tập dữ liệu.
- B. Tiêu chí chấp nhận thường được xác định dưới dạng các ngưỡng chỉ số thống kê phù hợp với rủi ro nghiệp vụ (ví dụ: Recall ≥ 90%, Precision ≥ 85%).
- C. Functional Correctness không thể đo lường được trên hệ thống AI nên không cần kiểm thử.
- D. Chỉ cần kiểm tra một ví dụ đầu vào duy nhất đúng là đủ để kết luận mô hình đạt chuẩn.

---

<details>
<summary><strong>Xem Đáp án & Giải thích chi tiết (Chương 2)</strong></summary>

1. **Đáp án: A**
   - **Giải thích**: **ISO/IEC 25059** là chuẩn mở rộng trực tiếp của ISO/IEC 25010 dành cho hệ thống AI.

2. **Đáp án: B**
   - **Giải thích**: Deep Neural Network vốn có *Interpretability* nội tại thấp (hộp đen), nhưng việc dùng kỹ thuật hậu kiểm như SHAP/LIME để giải thích lý do của **một quyết định cụ thể** đáp ứng đặc tính **Explainability**.

3. **Đáp án: B**
   - **Giải thích**: Khi AI tối ưu máy móc một chỉ số hẹp (CTR) mà gây ra hệ quả kinh doanh tiêu cực ngoài dự tính (tỷ lệ trả hàng tăng vọt), đó là **Side Effects / Reward Hacking**.

4. **Đáp án: A**
   - **Giải thích**: Dữ liệu huấn luyện/kiểm thử chỉ đại diện cho một nhóm giọng nói hẹp là **Sampling Bias**; đồng thời hiệu năng suy giảm mạnh khi có tạp âm thực tế cho thấy mô hình thiếu **Robustness**.

5. **Đáp án: B**
   - **Giải thích**: Prompt thuần túy không bao giờ đảm bảo an toàn tuyệt đối trước *hallucination* hoặc *prompt injection*. Kết hợp **Deterministic Guardrails** (giới hạn cứng bằng code) và **Human-in-the-Loop** cho giao dịch vượt ngưỡng là thực hành chuẩn về *Functional Safety* và *Controllability*.

6. **Đáp án: B**
   - **Giải thích**: Do bản chất xác suất của hệ thống AI, *Functional Correctness* được đánh giá thông qua các ngưỡng chỉ số thống kê gắn liền với tác động nghiệp vụ thay vì kỳ vọng tuyệt đối 100%.

</details>

---

[← Chương 1: Giới thiệu về AI](./01-chuong-1-gioi-thieu-ve-ai.md) | [Trang chủ CT-AI v2.0](./README.md) | [Chương 3: Machine Learning →](./03-chuong-3-machine-learning.md)
