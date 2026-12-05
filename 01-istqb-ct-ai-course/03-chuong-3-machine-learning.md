# Chương 3: Machine Learning (Học máy & Các chỉ số Đánh giá)

> [!NOTE]
> **Trọng số đề thi ISTQB CT-AI v2.0**: **7 câu hỏi (~17.5% đề thi)** — bao gồm cả các câu hỏi **K3 (Apply — 2 điểm/câu)** yêu cầu **tính toán trực tiếp từ Ma trận nhầm lẫn (Confusion Matrix)** và lựa chọn chỉ số đánh giá phù hợp với bài toán nghiệp vụ. Đây là một trong những chương quan trọng nhất quyết định điểm đỗ.

---

## Mục tiêu học tập (Learning Objectives)

Sau khi hoàn thành Chương 3, bạn sẽ nắm vững:
- **AI-3.1 (K2)**: Phân biệt 3 mô thức học máy chính (*Supervised, Unsupervised, Reinforcement Learning*) và *Self-Supervised Learning*.
- **AI-3.2 (K2)**: Hiểu luồng công việc ML từ đầu đến cuối (*End-to-End ML Workflow*) và vai trò của *Pretrained Models*, *Transfer Learning*, *Fine-tuning* và kiến trúc **RAG**.
- **AI-3.3 (K2)**: Áp dụng đúng kỹ thuật phân chia tập dữ liệu (*Train / Validation / Test*, *k-Fold Cross-Validation*) và phát hiện sớm bẫy **Data Leakage**, **Overfitting / Underfitting**.
- **AI-3.4 (K2)**: Hiểu cấu trúc cơ bản của **Mạng nơ-ron nhân tạo (Neural Networks)** và các tiêu chí độ phủ cấu trúc (*Neuron Coverage, Threshold Coverage, Sign-Change, Value-Change*).
- **AI-3.5 (K3)**: Tính toán chính xác và biện luận được các chỉ số hiệu năng chức năng: **Confusion Matrix, Accuracy, Precision, Recall, Specificity, FPR, F1-Score, ROC-AUC** (Phân loại) và **MSE, RMSE, MAE, R²** (Hồi quy).

---

## 3.1. Các Mô thức Học máy (Machine Learning Paradigms)

| Mô thức (Paradigm) | Đặc điểm dữ liệu | Bài toán phổ biến | Ví dụ thực tế tại `MiniShop` & `Wallet ABC` |
| :--- | :--- | :--- | :--- |
| **Supervised Learning** *(Học có giám sát)* | Dữ liệu có gắn nhãn (*Labeled Data*: cặp `X → Y`) | **Classification** (phân loại nhãn rời rạc), **Regression** (dự đoán giá trị số liên tục) | Phân loại giao dịch `Wallet ABC` là *Gian lận / Hợp lệ*; Dự đoán thời gian giao hàng (giờ) của đơn `MiniShop` |
| **Unsupervised Learning** *(Học không giám sát)* | Dữ liệu **không có nhãn** (`X` thuần túy) | **Clustering** (phân cụm), **Association Rules** (luật kết hợp), **Anomaly Detection** (phát hiện bất thường) | Phân nhóm khách hàng `MiniShop` theo hành vi chi tiêu; Phát hiện mẫu lưu lượng truy cập bất thường |
| **Reinforcement Learning (RL)** *(Học tăng cường)* | Tác tử (*Agent*) tương tác môi trường, nhận **Phần thưởng / Hình phạt** (*Reward / Penalty*) | Tối ưu chiến lược ra quyết định theo chuỗi (*Policy Optimization*) | Tối ưu giá bán linh hoạt (*dynamic pricing*) hoặc điều phối robot kho hàng tự động |
| **Self-Supervised Learning** *(Học tự giám sát)* | Tự sinh tín hiệu giám sát từ chính cấu trúc dữ liệu thô | Huấn luyện trước *Foundation Models / LLMs* (dự đoán token tiếp theo hoặc từ bị che) | Giai đoạn pretraining các mô hình ngôn ngữ nền tảng đứng sau `MiniShop SupportBot` |

---

## 3.2. Quy trình Machine Learning (End-to-End ML Workflow)

```mermaid
flowchart LR
    S1["1. Xác định bài toán & Mục tiêu (KPI/Metrics)"] --> S2["2. Thu thập & Chuẩn bị Dữ liệu (Clean, Label, Split)"]
    S2 --> S3["3. Kỹ thuật Đặc trưng (Feature Engineering)"]
    S3 --> S4["4. Huấn luyện & Tinh chỉnh (Train + Validation)"]
    S4 --> S5["5. Đánh giá độc lập (Test Set & Slice Metrics)"]
    S5 -->|"Chưa đạt ngưỡng"| S2
    S5 -->|"Đạt tiêu chí QA"| S6["6. Triển khai (Shadow / Canary / Prod)"]
    S6 --> S7["7. Giám sát Drift & Tái huấn luyện (CT)"]
    S7 -->|"Phát hiện Model Decay"| S2
```

### Tái sử dụng & Thích ứng Mô hình: Pretrained, Transfer Learning, Fine-tuning và RAG

Trong thực tế doanh nghiệp, rất ít tổ chức tự huấn luyện mô hình lớn từ con số 0 (*train from scratch*). Thay vào đó, có 4 kỹ thuật thích ứng phổ biến:

| Kỹ thuật | Bản chất | Chi phí & Dữ liệu | Khi nào chọn? |
| :--- | :--- | :--- | :--- |
| **Pretrained Model (Zero-shot / Prompting)** | Dùng trực tiếp mô hình đã huấn luyện sẵn thông qua API hoặc prompt | Thấp nhất, không cần huấn luyện lại | Tác vụ tổng quát: tóm tắt đánh giá sản phẩm, dịch mô tả `MiniShop` |
| **Transfer Learning** | Giữ nguyên các lớp trích xuất đặc trưng gốc, chỉ huấn luyện lại tầng đầu ra (*head*) | Trung bình (vài nghìn mẫu) | Nhận diện lỗi bao bì riêng của kho hàng `MiniShop` từ mô hình thị giác gốc |
| **Fine-tuning (Full / LoRA)** | Cập nhật trọng số mô hình trên tập dữ liệu miền chuyên sâu | Cao hơn, đòi hỏi dữ liệu sạch & kiểm soát *catastrophic forgetting* | Cần giọng điệu thương hiệu đặc thù hoặc phân loại nhãn nghiệp vụ sâu |
| **RAG (Retrieval-Augmented Generation)** | Không sửa trọng số LLM; truy xuất tài liệu mới nhất từ Vector DB ghép vào prompt | Linh hoạt cao, cập nhật tri thức theo thời gian thực | `MiniShop SupportBot` tra cứu chính sách đổi trả, tồn kho và khuyến mãi thay đổi hằng ngày |

```mermaid
flowchart LR
    Q["Câu hỏi người dùng (Query)"] --> E["Embedding Model"]
    E --> VDB["Vector Database (Kho tài liệu MiniShop)"]
    VDB -->|"Top-K đoạn văn liên quan"| CTX["Ngữ cảnh truy xuất (Retrieved Context)"]
    Q --> PROMPT["Prompt ghép (System + Context + Query)"]
    CTX --> PROMPT
    PROMPT --> LLM["LLM Generator"]
    LLM --> ANS["Câu trả lời có trích dẫn nguồn"]
```

---

## 3.3. Phân chia Dữ liệu, Overfitting/Underfitting & Bẫy Data Leakage

### A. Ba phân vùng dữ liệu bắt buộc

1. **Training Set (~60–80%)**: Dùng để thuật toán học các trọng số (*weights/parameters*).
2. **Validation Set (~10–20%)**: Dùng trong quá trình phát triển để tinh chỉnh siêu tham số (*hyperparameters* như learning rate, độ sâu cây), chọn kiến trúc mô hình và áp dụng *Early Stopping*.
3. **Test Set (~10–20%)**: **Tuyệt đối giữ kín ("khóa két")** cho đến bước đánh giá cuối cùng nhằm ước lượng khách quan khả năng tổng quát hóa (*generalization*) trên dữ liệu chưa từng thấy.

> [!TIP]
> **Khi dữ liệu ít**: Sử dụng **k-Fold Cross-Validation** (thường `k = 5` hoặc `k = 10`): chia phần Train+Val thành `k` phần bằng nhau, xoay vòng `k` lần dùng 1 phần để thẩm định và `k-1` phần để huấn luyện, rồi lấy trung bình kết quả. Sau đó vẫn kiểm chứng cuối cùng trên một **Test Set tách biệt hoàn toàn**.

### B. Overfitting vs. Underfitting

| Hiện tượng | Biểu hiện trên Train Set | Biểu hiện trên Val/Test Set | Nguyên nhân điển hình & Cách khắc phục |
| :--- | :--- | :--- | :--- |
| **Underfitting** *(Chưa khớp)* | Lỗi **cao** (điểm kém) | Lỗi **cao** (điểm kém) | Mô hình quá đơn giản, thiếu đặc trưng, huấn luyện chưa đủ vòng → Tăng độ phức tạp mô hình, thêm đặc trưng có ý nghĩa |
| **Good Fit** *(Khớp tốt)* | Lỗi **thấp** | Lỗi **thấp** và sát Train | Cân bằng tốt giữa *Bias* và *Variance* |
| **Overfitting** *(Quá khớp)* | Lỗi **rất thấp** (gần 100%) | Lỗi **cao** (tụt mạnh) | Mô hình học thuộc cả nhiễu; tập train nhỏ so với số tham số → Tăng dữ liệu, *Regularization (L1/L2, Dropout)*, *Early Stopping*, giảm độ phức tạp |

### C. Bẫy Data Leakage (Rò rỉ Dữ liệu)

**Data Leakage** xảy ra khi thông tin đáng lẽ chỉ xuất hiện ở tương lai hoặc trong *Test Set* vô tình lọt vào quá trình huấn luyện. Hậu quả: điểm đánh giá trên phòng lab đẹp rực rỡ (ví dụ 99%), nhưng triển khai lên production thì thất bại thảm hại.

**3 lỗi Data Leakage kinh điển QA phải soi kỹ**:
1. **Tiền xử lý trước khi chia tập**: Tính giá trị trung bình/độ lệch chuẩn (*StandardScaler*) hoặc điền dữ liệu thiếu (*imputation*) trên **toàn bộ dataset** rồi mới chia Train/Test. *(Đúng phải là: Split trước → Fit scaler trên Train → Transform sang Val/Test)*.
2. **Rò rỉ theo thời gian (*Temporal Leakage*)**: Chia ngẫu nhiên (*random split*) trên dữ liệu chuỗi thời gian giao dịch `Wallet ABC`, khiến dữ liệu tháng 12 lọt vào tập Train để "dự đoán" dữ liệu tháng 10. *(Đúng phải là: Time-based Split)*.
3. **Trùng lặp bản ghi xuyên tập (*Near-duplicate across splits*)**: Cùng một ảnh sản phẩm chụp hơi lệch góc hoặc cùng một phiên khách hàng xuất hiện cả ở Train và Test.

---

## 3.4. Mạng Nơ-ron Nhân tạo (Neural Networks) & Độ phủ Cấu trúc

Một mạng nơ-ron sâu (*Deep Neural Network — DNN*) gồm **Input Layer**, nhiều **Hidden Layers** và **Output Layer**. Mỗi nơ-ron tính tổng có trọng số đầu vào cộng hệ số chặn (*bias*) rồi đi qua một **hàm kích hoạt (*Activation Function*)** như ReLU, Sigmoid hoặc Softmax.

Vì mô hình DNN không có câu lệnh `if/else` truyền thống, ISTQB giới thiệu các tiêu chí kiểm thử cấu trúc hộp trắng (*White-box Structural Coverage*) riêng cho mạng nơ-ron:

| Tiêu chí độ phủ NN | Định nghĩa cốt lõi | Độ chặt |
| :--- | :--- | :---: |
| **Neuron Coverage** | Tỷ lệ phần trăm nơ-ron có giá trị kích hoạt vượt ngưỡng cố định (thường > 0) trên toàn bộ bộ test | Cơ bản |
| **Threshold Coverage** | Mở rộng của Neuron Coverage với một ngưỡng kích hoạt tùy chọn `t` (`activation > t`, ví dụ `t = 0.75`) | Trung bình |
| **Sign-Change Coverage** | Kiểm tra xem khi thay đổi đầu vào, có tồn tại cặp test khiến một nơ-ron đổi dấu kích hoạt (từ dương sang âm hoặc ngược lại) trong khi các nơ-ron cùng lớp giữ nguyên dấu | Cao |
| **Value-Change Coverage** | Tương tự Sign-Change nhưng đo sự thay đổi **biên độ giá trị** vượt một khoảng `d` xác định thay vì chỉ đổi dấu | Cao |
| **Sign-Sign Coverage (MC/DC cho NN)** | Tương tự MC/DC truyền thống: chứng minh mỗi nơ-ron lớp trước có thể độc lập làm đổi dấu nơ-ron lớp kế tiếp | Rất cao |

---

## 3.5. Chỉ số Hiệu năng Chức năng ML (K3 — Trọng tâm Tính toán đi thi!)

### A. Ma trận Nhầm lẫn (Confusion Matrix) cho Phân loại Nhị phân

Giả sử bài toán phát hiện gian lận tại `Wallet ABC`:
- **Positive (P)**: Giao dịch **Gian lận** (*Fraud*) — điều hệ thống đang săn tìm.
- **Negative (N)**: Giao dịch **Hợp lệ** (*Legit*).

| | **Dự đoán: Positive (Gian lận)** | **Dự đoán: Negative (Hợp lệ)** |
| :--- | :---: | :---: |
| **Thực tế: Positive (Gian lận)** | **TP** *(True Positive — Bắt đúng gian lận)* | **FN** *(False Negative — Bỏ lọt gian lận / Type II Error)* |
| **Thực tế: Negative (Hợp lệ)** | **FP** *(False Positive — Báo động giả / Type I Error)* | **TN** *(True Negative — Cho qua đúng giao dịch thật)* |

### B. Hệ thống Công thức Bắt buộc Thuộc lòng (K3)

| Chỉ số | Công thức | Câu hỏi diễn giải dễ nhớ |
| :--- | :--- | :--- |
| **Accuracy** *(Độ chính xác)* | $\dfrac{TP + TN}{TP + TN + FP + FN}$ | Tổng thể đoán đúng bao nhiêu % trên mọi ca? |
| **Precision** *(Độ chuẩn xác)* | $\dfrac{TP}{TP + FP}$ | Trong các ca **bị báo Positive**, bao nhiêu % thực sự đúng? *(Kiểm soát FP)* |
| **Recall / Sensitivity / TPR** *(Độ phủ / Độ nhạy)* | $\dfrac{TP}{TP + FN}$ | Trong các ca **thực tế là Positive**, bắt được bao nhiêu %? *(Kiểm soát FN)* |
| **Specificity / TNR** *(Độ đặc hiệu)* | $\dfrac{TN}{TN + FP}$ | Trong các ca **thực tế là Negative**, giữ đúng được bao nhiêu %? |
| **False Positive Rate (FPR)** | $\dfrac{FP}{FP + TN} = 1 - \text{Specificity}$ | Trong các ca **thực tế là Negative**, báo nhầm bao nhiêu %? |
| **F1-Score** | $2 \times \dfrac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}}$ | Trung bình điều hòa cân bằng giữa Precision và Recall |

### C. Ví dụ Tính toán từng bước 1: Bài toán Phân loại (`Wallet ABC`)

> **Đề bài**: Đánh giá mô hình chống gian lận trên **1.000 giao dịch** (`100` gian lận thật, `900` hợp lệ thật). Kết quả thu được:
> - `TP = 80` (bắt đúng 80 ca gian lận)
> - `FN = 20` (bỏ lọt 20 ca gian lận)
> - `FP = 40` (khóa nhầm 40 giao dịch hợp lệ)
> - `TN = 860` (cho qua đúng 860 giao dịch hợp lệ)

**Giải từng bước**:
1. **Accuracy** = `(80 + 860) / 1000` = `940 / 1000` = **94.0%**
2. **Precision** = `80 / (80 + 40)` = `80 / 120` = **66.67%** *(cứ 3 cảnh báo gian lận thì có 1 cảnh báo nhầm)*
3. **Recall (Sensitivity)** = `80 / (80 + 20)` = `80 / 100` = **80.0%** *(bắt được 80% tổng số ca gian lận, vẫn lọt 20%)*
4. **Specificity** = `860 / (860 + 40)` = `860 / 900` = **95.56%**
5. **FPR** = `40 / (40 + 860)` = `40 / 900` = **4.44%** *(kiểm tra chéo: `100% - 95.56% = 4.44%`)*
6. **F1-Score** = `2 × (0.6667 × 0.80) / (0.6667 + 0.80)` = `1.0667 / 1.4667` ≈ **72.73%**

### D. Đường cong ROC và Chỉ số ROC-AUC

Khi mô hình phân loại xuất ra xác suất (từ `0.0` đến `1.0`), việc hạ ngưỡng quyết định (*classification threshold*, ví dụ từ `0.5` xuống `0.3`) sẽ tăng **Recall (TPR)** nhưng đồng thời làm tăng **FPR** (nhiều báo động giả hơn).
- **Đường cong ROC** vẽ đồ thị **TPR** (trục tung) theo **FPR** (trục hoành) trên mọi ngưỡng quyết định.
- **ROC-AUC** (*Area Under the ROC Curve*) có giá trị từ `0.5` (tương đương tung đồng xu ngẫu nhiên) đến `1.0` (phân tách hoàn hảo). ROC-AUC giúp đánh giá sức mạnh xếp hạng tổng quát của mô hình độc lập với ngưỡng cắt cụ thể.

### E. Bảng Quyết định Chọn Chỉ số theo Rủi ro Nghiệp vụ (Rất hay hỏi trong đề K2/K3!)

| Kịch bản nghiệp vụ | Lỗi nào đắt giá hơn? | Chỉ số ưu tiên hàng đầu | Giải thích ngắn gọn |
| :--- | :---: | :---: | :--- |
| Chẩn đoán ung thư / Phát hiện gian lận thẻ lớn `Wallet ABC` / Cảnh báo lỗi phanh xe tự lái | **FN** *(Bỏ lọt)* | **Recall (Sensitivity)** | Bỏ sót 1 ca dương tính có thể gây mất mạng hoặc mất tiền cực lớn; báo động giả có thể kiểm tra lại |
| Tự động khóa vĩnh viễn tài khoản / Lọc email công việc quan trọng vào Spam / Gợi ý sản phẩm VIP `MiniShop` | **FP** *(Báo nhầm)* | **Precision** | Khóa nhầm khách hàng chân chính hoặc chặn nhầm email hợp đồng gây thiệt hại uy tín ngay lập tức |
| Phân loại dữ liệu mất cân bằng cần cân đối cả hai lỗi FP & FN | **Cả FP và FN** | **F1-Score** *(hoặc PR-AUC)* | Tránh ảo giác của Accuracy và phạt nặng nếu một trong hai chỉ số Precision hoặc Recall quá thấp |
| Đánh giá hiệu năng tổng quát trên dữ liệu cân bằng hai lớp | Tương đương | **Accuracy** / **ROC-AUC** | Chỉ dùng Accuracy khi các lớp cân bằng và chi phí FP ≈ FN |

### F. Chỉ số cho Bài toán Hồi quy (Regression Metrics) & Ví dụ Tính toán 2

Với bài toán dự đoán số thực (ví dụ: dự đoán thời gian giao hàng của `MiniShop`), ta không dùng Confusion Matrix mà dùng:
- **MAE** (*Mean Absolute Error*): $\dfrac{1}{n}\sum |y_i - \hat{y}_i|$ — Sai số tuyệt đối trung bình (cùng đơn vị đo, ít nhạy cảm với ngoại lệ *outlier*).
- **MSE** (*Mean Squared Error*): $\dfrac{1}{n}\sum (y_i - \hat{y}_i)^2$ — Bình phương sai số trung bình (**phạt rất nặng các sai số lớn / outlier**).
- **RMSE** (*Root Mean Squared Error*): $\sqrt{\text{MSE}}$ — Đưa MSE về lại cùng đơn vị đo ban đầu.
- **R²** (*Coefficient of Determination*): $1 - \dfrac{\sum (y_i - \hat{y}_i)^2}{\sum (y_i - \bar{y})^2}$ — Tỷ lệ phương sai của dữ liệu được mô hình giải thích (càng gần `1.0` càng tốt).

> **Ví dụ Tính toán 2 (`MiniShop` dự đoán thời gian giao hàng — đơn vị: giờ)**:
> Có 4 đơn hàng với thời gian thực tế $y = [24, 30, 48, 38]$ (trung bình $\bar{y} = 35$) và mô hình dự đoán $\hat{y} = [26, 27, 44, 39]$.
> - Sai số $(y_i - \hat{y}_i) = [-2, +3, +4, -1]$
> - **MAE** = `(|-2| + |3| + |4| + |-1|) / 4` = `10 / 4` = **2.5 giờ**
> - **MSE** = `(4 + 9 + 16 + 1) / 4` = `30 / 4` = **7.5 giờ²**
> - **RMSE** = `√7.5` ≈ **2.74 giờ**
> - **Tổng bình phương phương sai gốc** $SS_{tot} = (24-35)^2 + (30-35)^2 + (48-35)^2 + (38-35)^2 = 121 + 25 + 169 + 9 = 324$
> - **R²** = `1 - (30 / 324)` ≈ **0.9074** *(mô hình giải thích được 90.74% biến thiên thời gian giao hàng)*.

---

## Tóm tắt & Lưu ý đi thi (Exam Summary)

> [!CAUTION]
> **5 bẫy "chết người" trong đề thi Chương 3 ISTQB CT-AI v2.0**:
> 1. **Bẫy Accuracy trên tập mất cân bằng**: Nếu chỉ có 1% gian lận và mô hình đoán tất cả là "Hợp lệ", Accuracy vẫn đạt **99%** nhưng **Recall = 0%** — mô hình hoàn toàn vô dụng!
> 2. **Nhầm mẫu số Precision và Recall**: Precision chia cho tổng **dự đoán Positive** (`TP + FP`); Recall chia cho tổng **thực tế Positive** (`TP + FN`).
> 3. **Nhầm F1-Score với trung bình cộng**: F1 là **trung bình điều hòa** (`2PR / (P+R)`), luôn nhỏ hơn hoặc bằng trung bình cộng `(P+R)/2`.
> 4. **Bẫy Data Leakage khi tiền xử lý**: Luôn chia tập Train/Val/Test **trước** khi chuẩn hóa dữ liệu (*scaling*), điền giá trị khuyết (*imputation*) hoặc chọn đặc trưng (*feature selection*).
> 5. **Nhầm MSE và MAE trước Outlier**: MSE bình phương sai số nên nhạy cảm và phạt nặng ngoại lệ (*outlier*) hơn MAE.

---

## Bài tập luyện tập Chương 3 (8 câu hỏi — gồm 4 câu K3 Tính toán & Phân tích)

### Câu 1 (K1)
Trong quy trình chuẩn bị dữ liệu cho mô hình Machine Learning, tập dữ liệu nào được sử dụng để **tinh chỉnh siêu tham số (hyperparameters)** và lựa chọn kiến trúc mô hình tối ưu trước bước đánh giá cuối cùng?
- A. Training Set.
- B. Validation Set.
- C. Test Set.
- D. Production Drift Set.

### Câu 2 (K2)
Đội ngũ dữ liệu `Wallet ABC` áp dụng bộ chuẩn hóa `StandardScaler` tính trung bình và độ lệch chuẩn trên **toàn bộ 100.000 giao dịch** trước khi tách 80% làm Training Set và 20% làm Test Set. Rủi ro nghiêm trọng nào đã xảy ra?
- A. Underfitting do mô hình quá đơn giản.
- B. Data Leakage vì thông tin thống kê của Test Set đã rò rỉ vào quá trình biến đổi dữ liệu huấn luyện.
- C. Concept Drift do hành vi người dùng thay đổi trên production.
- D. Catastrophic Forgetting do Fine-tuning quá lâu.

### Câu 3 (K2)
Một mô hình phân loại đánh giá bình luận tiêu cực trên `MiniShop` đạt **Accuracy = 99.2%** trên Training Set nhưng chỉ đạt **68.5%** trên Validation Set và **67.0%** trên Test Set. Kết luận nào sau đây là chính xác nhất?
- A. Mô hình đang bị Underfitting.
- B. Mô hình đạt Good Fit và sẵn sàng triển khai.
- C. Mô hình đang bị Overfitting nghiêm trọng vào tập huấn luyện.
- D. Validation Set bị thiếu nhãn đầu ra.

### Câu 4 (K3 — Tính toán Confusion Matrix)
Một mô hình phát hiện hàng giả của `MiniShop` được kiểm thử trên **200 sản phẩm** và thu được bảng kết quả sau:
- Phát hiện đúng hàng giả (`TP`) = **45**
- Gắn cờ nhầm hàng chính hãng thành hàng giả (`FP`) = **15**
- Bỏ lọt hàng giả thành hàng chính hãng (`FN`) = **5**
- Xác nhận đúng hàng chính hãng (`TN`) = **135**

Giá trị **Precision** và **Recall** của mô hình lần lượt là bao nhiêu?
- A. Precision = 90.0%, Recall = 75.0%.
- B. Precision = 75.0%, Recall = 90.0%.
- C. Precision = 75.0%, Recall = 95.0%.
- D. Precision = 90.0%, Recall = 90.0%.

### Câu 5 (K3 — Tính toán F1-Score & Accuracy)
Một mô hình phân loại khiếu nại khẩn cấp trên `MiniShop SupportBot` có kết quả trên 1.000 yêu cầu:
`TP = 60`, `FP = 40`, `FN = 90`, `TN = 810`.
Hãy tính **F1-Score** của mô hình này.
- A. 50.0%.
- B. 48.0%.
- C. 60.0%.
- D. 87.0%.

### Câu 6 (K3 — Bẫy dữ liệu mất cân bằng)
Trên tập kiểm thử gồm **1.000 giao dịch** của `Wallet ABC` (trong đó chỉ có **10 giao dịch gian lận** và **990 giao dịch hợp lệ**), một mô hình ngây thơ luôn dự đoán **tất cả 1.000 giao dịch đều là Hợp lệ (Negative)**. Các chỉ số của mô hình này là gì?
- A. Accuracy = 99.0%, Recall = 0%, Specificity = 100%.
- B. Accuracy = 99.0%, Recall = 100%, Specificity = 0%.
- C. Accuracy = 1.0%, Recall = 0%, Specificity = 100%.
- D. Accuracy = 99.0%, Precision = 99.0%, F1-Score = 99.0%.

### Câu 7 (K3 — Ra quyết định chọn mô hình)
Đội QA `Wallet ABC` so sánh 2 mô hình phát hiện gian lận thẻ tín dụng trên cùng 1.000 giao dịch (100 ca gian lận thật, 900 ca hợp lệ):
- **Mô hình A**: `TP = 92`, `FN = 8`, `FP = 28`, `TN = 872`
- **Mô hình B**: `TP = 70`, `FN = 30`, `FP = 5`, `TN = 895`

Biết rằng chi phí tài chính của một giao dịch gian lận bị bỏ lọt (`FN`) cao gấp **50 lần** chi phí gọi điện xác minh một cảnh báo giả (`FP`). QA nên khuyến nghị chọn mô hình nào và vì sao?
- A. Chọn Mô hình B vì có Accuracy cao hơn (96.5% so với 96.4%).
- B. Chọn Mô hình B vì có Precision cao hơn (93.3% so với 76.7%).
- C. Chọn Mô hình A vì có Recall cao hơn vượt trội (92.0% so với 70.0%), giảm mạnh số ca bỏ lọt gian lận `FN` đắt giá.
- D. Hai mô hình tương đương nhau nên chọn ngẫu nhiên.

### Câu 8 (K2)
Trong kiểm thử bài toán hồi quy dự đoán thời gian giao hàng `MiniShop`, đội vận hành muốn **phạt thật nặng** những đơn hàng bị dự đoán lệch quá xa thực tế (ví dụ lệch 24–48 giờ so với thực tế). Chỉ số nào phản ánh yêu cầu này tốt hơn giữa **MAE** và **MSE/RMSE**?
- A. MAE vì lấy giá trị tuyệt đối giúp phóng đại các sai số cực đoan.
- B. MSE / RMSE vì phép bình phương sai số sẽ tăng trọng số phạt rất mạnh đối với các sai số lớn (*outliers*).
- C. Confusion Matrix vì mọi bài toán ML đều phải đo bằng F1-Score.
- D. Neuron Coverage vì chỉ số này đo sai số thời gian giao hàng.

---

<details>
<summary><strong>Xem Đáp án & Giải thích từng bước (Chương 3)</strong></summary>

1. **Đáp án: B**
   - **Giải thích**: *Validation Set* dùng để tinh chỉnh siêu tham số và chọn mô hình; *Test Set* phải được giữ độc lập hoàn toàn đến bước đánh giá cuối.

2. **Đáp án: B**
   - **Giải thích**: Tính thống kê chuẩn hóa trên toàn bộ dữ liệu trước khi split làm rò rỉ thông tin phân phối của *Test Set* vào quá trình huấn luyện — đây là trường hợp kinh điển của **Data Leakage**.

3. **Đáp án: C**
   - **Giải thích**: Kết quả xuất sắc trên Training Set (99.2%) nhưng sụt giảm thê thảm trên Validation/Test Set (~67–68%) là dấu hiệu đặc trưng của **Overfitting**.

4. **Đáp án: B**
   - **Giải thích từng bước**:
     - $\text{Precision} = \dfrac{TP}{TP + FP} = \dfrac{45}{45 + 15} = \dfrac{45}{60} = 75.0\%$
     - $\text{Recall} = \dfrac{TP}{TP + FN} = \dfrac{45}{45 + 5} = \dfrac{45}{50} = 90.0\%$

5. **Đáp án: B**
   - **Giải thích từng bước**:
     - $\text{Precision} = \dfrac{60}{60 + 40} = \dfrac{60}{100} = 0.60$ (60%)
     - $\text{Recall} = \dfrac{60}{60 + 90} = \dfrac{60}{150} = 0.40$ (40%)
     - $\text{F1-Score} = 2 \times \dfrac{0.60 \times 0.40}{0.60 + 0.40} = \dfrac{0.48}{1.00} = 0.48 = 48.0\%$
     - *(Lưu ý bẫy: Đáp án A là trung bình cộng 50%, đáp án D là Accuracy 87% — cả hai đều sai!)*.

6. **Đáp án: A**
   - **Giải thích từng bước**: Mô hình đoán tất cả là Negative nên `TP = 0`, `FP = 0`, `FN = 10`, `TN = 990`.
     - $\text{Accuracy} = (0 + 990) / 1000 = 99.0\%$
     - $\text{Recall} = 0 / (0 + 10) = 0\%$
     - $\text{Specificity} = 990 / (990 + 0) = 100\%$
     - $\text{Precision} = 0 / 0$ (không xác định).

7. **Đáp án: C**
   - **Giải thích từng bước**:
     - Mô hình A: Recall = `92/100 = 92.0%` (chỉ lọt `8` ca FN), Accuracy = `964/1000 = 96.4%`.
     - Mô hình B: Recall = `70/100 = 70.0%` (lọt tới `30` ca FN), Accuracy = `965/1000 = 96.5%`.
     - Vì chi phí **FN** cao gấp 50 lần **FP**, ta bắt buộc ưu tiên **Recall** để giảm thiểu `FN` → Chọn **Mô hình A**.

8. **Đáp án: B**
   - **Giải thích**: **MSE / RMSE** bình phương sai số $(y_i - \hat{y}_i)^2$, nên một đơn hàng trễ sai lệch 20 giờ sẽ bị phạt gấp `100 lần` đơn lệch 2 giờ (trong khi MAE chỉ tính gấp 10 lần).

</details>

---

[← Chương 2: Đặc tính Chất lượng Hệ thống AI](./02-chuong-2-dac-tinh-chat-luong-he-thong-ai.md) | [Trang chủ CT-AI v2.0](./README.md) | [Chương 4: Kiểm thử Hệ thống AI →](./04-chuong-4-kiem-thu-he-thong-ai.md)
