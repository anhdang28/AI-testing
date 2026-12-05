# Cheatsheet Cấp tốc ISTQB CT-AI Syllabus v2.0

> **Điều hướng:** [Về Trung tâm Ôn thi](./README.md) | [Về Mục lục Khóa học](../README.md) | [Mock Exam 01](./mock-exam-01.md) | [Mock Exam 02](./mock-exam-02.md)

---

## 1. Bảng Công thức Confusion Matrix & Mẹo Tính nhẩm Cực nhanh

### Ma trận Nhầm lẫn Chuẩn (Confusion Matrix)

| | **Dự đoán: Positive (`Pred = 1`)** | **Dự đoán: Negative (`Pred = 0`)** | **Tổng theo hàng (Thực tế)** |
| :--- | :---: | :---: | :---: |
| **Thực tế: Positive (`Actual = 1`)** | **TP** *(True Positive)* | **FN** *(False Negative — Bỏ sót)* | `TP + FN` *(Actual Positives)* |
| **Thực tế: Negative (`Actual = 0`)** | **FP** *(False Positive — Báo động giả)* | **TN** *(True Negative)* | `FP + TN` *(Actual Negatives)* |
| **Tổng theo cột (Dự đoán)** | `TP + FP` *(Predicted Positives)* | `FN + TN` *(Predicted Negatives)* | `N = TP + TN + FP + FN` |

### 6 Công thức Bắt buộc Thuộc lòng

| Chỉ số (Metric) | Công thức chuẩn | Ý nghĩa trực quan | Khi nào ưu tiên? |
| :--- | :--- | :--- | :--- |
| **Accuracy** *(Độ chính xác tổng thể)* | $\dfrac{TP + TN}{TP + TN + FP + FN}$ | Tổng số đoán đúng / Tổng số mẫu | Chỉ đáng tin khi dữ liệu **cân bằng lớp** (*Balanced*). **Vô dụng** trên tập mất cân bằng nặng! |
| **Precision** *(Độ chuẩn xác / PPV)* | $\dfrac{TP}{TP + FP}$ | Trong số **mô hình đoán Positive**, bao nhiêu % là đúng? | Khi **chi phí FP rất đắt** (khóa nhầm shop uy tín, lọc nhầm email quan trọng). |
| **Recall** *(Độ nhạy / Sensitivity / TPR)* | $\dfrac{TP}{TP + FN}$ | Trong số **thực tế là Positive**, mô hình bắt được bao nhiêu %? | Khi **chi phí FN rất đắt** (bỏ sót gian lận tài chính, bỏ sót ung thư, xe tự lái bỏ sót người đi bộ). |
| **Specificity** *(Độ đặc hiệu / TNR)* | $\dfrac{TN}{TN + FP}$ | Trong số **thực tế là Negative**, mô hình loại trừ đúng bao nhiêu %? | Xác minh khả năng nhận đúng trường hợp bình thường / an toàn. |
| **FPR** *(False Positive Rate)* | $\dfrac{FP}{FP + TN} = 1 - \text{Specificity}$ | Trong số thực tế Negative, bao nhiêu % bị báo động giả? | Trục hoành ($X$) của đường cong **ROC Curve** (trục tung $Y$ là TPR/Recall). |
| **F1-Score** *(Trung bình điều hòa P & R)* | $\dfrac{2 \times P \times R}{P + R} = \dfrac{2 \times TP}{2 \times TP + FP + FN}$ | Cân bằng giữa Precision và Recall (phạt nặng nếu một trong hai quá thấp). | Dữ liệu **mất cân bằng** và cần cân bằng cả FP lẫn FN. |

> [!TIP]
> **3 Mẹo Tính nhẩm Cứu sinh trong Phòng thi (Mental-Math Shortcuts):**
> 1. **Công thức F1 không cần tính P và R trung gian:** Dùng thẳng $F1 = \dfrac{2 \cdot TP}{2 \cdot TP + FP + FN}$. Vừa nhanh gấp 3 lần vừa tránh hoàn toàn sai số làm tròn!
>    - *Ví dụ kiểm chứng:* Cho `TP = 40, FP = 10, FN = 20, TN = 130` (`N = 200`):
>      - `Accuracy` = `(40 + 130) / 200` = `170 / 200` = **0.85 (85.0%)**
>      - `Precision` = `40 / (40 + 10)` = `40 / 50` = **0.80 (80.0%)**
>      - `Recall` = `40 / (40 + 20)` = `40 / 60` = `2/3` $\approx$ **0.667 (66.7%)**
>      - `Specificity` = `130 / (130 + 10)` = `130 / 140` = `13/14` $\approx$ **0.929 (92.9%)**
>      - `FPR` = `10 / 140` = `1/14` $\approx$ **0.071 (7.1%)** *(kiểm tra chéo: `0.929 + 0.071 = 1.000`)*
>      - `F1-Score` = `80 / (80 + 10 + 20)` = `80 / 110` = `8/11` $\approx$ **0.727 (72.7%)**
> 2. **Quy tắc chặn trên – chặn dưới cho F1:** $F1$ **luôn nằm giữa** $\min(P, R)$ và $\max(P, R)$, và luôn **nhỏ hơn hoặc bằng** trung bình cộng $\frac{P + R}{2}$ (lệch về phía số nhỏ hơn). Nếu `P = 0.80` và `R = 0.667`, trung bình cộng là `0.733` $\Rightarrow$ F1 chắc chắn phải nhỏ hơn `0.733` một chút (`0.727`)! Loại ngay đáp án nào lớn hơn trung bình cộng!
> 3. **Hiệu ứng Decision Threshold:**
>    - **Hạ ngưỡng** (ví dụ `0.5 -> 0.3`) $\Rightarrow$ Predicted Positive tăng $\Rightarrow$ **Recall TĂNG**, **Precision GIẢM**, **FPR TĂNG**.
>    - **Nâng ngưỡng** (ví dụ `0.5 -> 0.8`) $\Rightarrow$ Predicted Positive giảm $\Rightarrow$ **Precision TĂNG**, **Recall GIẢM**, **Specificity TĂNG**.

### Chỉ số Bài toán Hồi quy (Regression) & Phân cụm (Clustering)
- **MAE** (*Mean Absolute Error*): trung bình trị tuyệt đối sai số — **ít nhạy với outlier** hơn MSE/RMSE, cùng đơn vị với biến mục tiêu $Y$.
- **MSE** (*Mean Squared Error*) & **RMSE** ($\sqrt{MSE}$): bình phương sai số — **phạt cực nặng các sai số lớn (outliers)**; RMSE cùng đơn vị với $Y$.
- **$R^2$ (Coefficient of Determination)**: tỷ lệ phương sai của $Y$ được mô hình giải thích (`1.0` là hoàn hảo, `0` là ngang đoán trung bình, `< 0` là tệ hơn đoán trung bình).
- **Silhouette Score** *(Clustering)*: nằm trong `[-1, +1]`, càng gần `+1` thì các cụm càng tách biệt và kết dính tốt.

---

## 2. Bản đồ Chất lượng: ISO/IEC 25059 vs ISO/IEC 25010

**ISO/IEC 25059** là chuẩn mở rộng (*extension*) trực tiếp từ **ISO/IEC 25010** (chuẩn chất lượng phần mềm truyền thống) để bổ sung và điều chỉnh các thuộc tính đặc thù cho **AI Systems**:

| Đặc tính ISO/IEC 25010 (Gốc) | Mở rộng / Bổ sung nổi bật trong ISO/IEC 25059 (AI Systems) | Ý nghĩa kiểm thử CT-AI |
| :--- | :--- | :--- |
| **Functional Suitability** *(Tính phù hợp chức năng)* | Bổ sung **Functional Correctness** theo góc nhìn xác suất (*Probabilistic correctness*: Precision, Recall, F1, MAE) và **Functional Adaptability** (*Khả năng thích ứng*). | Không còn đúng/sai tuyệt đối 100% mà đánh giá qua ngưỡng thống kê (*acceptance thresholds*). |
| **Usability / Interaction Capability** | Bổ sung **User Controllability** *(Khả năng kiểm soát & can thiệp của con người)* và **Transparency / Explainability** *(Minh bạch & Giải thích được)*. | Người dùng có thể hiểu lý do AI đề xuất và ghi đè (*override / intervene*) khi cần. |
| **Reliability** *(Độ tin cậy)* | Nhấn mạnh **Robustness** *(Độ bền vững trước nhiễu/perturbation)* và ổn định trước dữ liệu ngoài phân phối (*OOD*). | Hiệu năng suy giảm mềm (*graceful degradation*) thay vì sụp đổ khi gặp dữ liệu nhiễu. |
| **Security** *(An ninh)* | Mở rộng sang mối đe dọa AI chuyên biệt: **Adversarial Attacks, Data Poisoning, Model Inversion / Extraction, Prompt Injection**. | Kiểm thử bảo mật không chỉ là SQLi/XSS mà còn là Red-Teaming & Input Sanitization. |
| **Safety** *(An toàn)* | Được nâng lên vai trò cốt lõi (tách biệt rõ rủi ro gây hại vật lý/tài chính/tâm lý cho con người, tránh **Unintended Side Effects & Reward Hacking**). | Bắt buộc kiểm thử **Safety Guardrails, Kill-Switch, Human Fallback**. |
| **Thuộc tính Đạo đức & Xã hội đặc thù AI** | Nhấn mạnh **Fairness / Non-discrimination (Bias mitigation)**, **Accountability (Trách nhiệm giải trình)**, **Privacy**. | Thực hiện *Slice-based Fairness Audit* và kiểm thử ẩn danh *PII*. |

---

## 3. So sánh Hệ thống AI Khóa (Locked) vs Tự thích ứng (Adaptive / Self-Learning)

| Tiêu chí | Locked AI System (Mô hình Khóa / Tĩnh) | Adaptive / Self-Learning AI System (Hệ thống Tự học liên tục) |
| :--- | :--- | :--- |
| **Cách cập nhật** | Trọng số được "đóng băng" sau khi triển khai; chỉ thay đổi khi đội ngũ kỹ sư chủ động retrain, test và phát hành phiên bản mới (Offline/Batch Retraining). | Tự động tiếp nhận dữ liệu mới ngoài môi trường vận hành và cập nhật trọng số/hành vi liên tục (Online Learning / Continuous Adaptation). |
| **Tính tái lập (Reproducibility)** | **Cao** (cùng input và cùng seed/config cho đầu ra nhất quán). | **Rất khó** (hành vi thay đổi theo thời gian tùy chuỗi dữ liệu hệ thống đã tiếp nhận). |
| **Rủi ro chính** | Dễ bị lỗi thời (**Model Decay**) khi gặp *Data Drift / Concept Drift* nếu không có lịch retrain định kỳ. | Rủi ro cực cao về **Catastrophic Forgetting**, **Data Poisoning** trực tuyến (kẻ xấu dạy hư bot ngoài Production), **Feedback Loop Bias**, và vượt rào an toàn (*unintended evolution*). |
| **Chiến lược Kiểm thử QA** | Tập trung kiểm thử kỹ **trước khi phát hành** (Data $\rightarrow$ Model $\rightarrow$ Integration) + giám sát Drift để lên lịch retrain thủ công/CI-CD. | Bắt buộc có **Continuous Automated Regression Gates**, **Guardrails / Safety Envelopes** giới hạn biên độ thay đổi hành vi, **Kill-Switch** và **Auto-Rollback** về snapshot an toàn! |

---

## 4. Tóm tắt Nhanh: Data Drift vs Concept Drift vs Label/Upstream Drift

| Loại Drift | Cái gì thay đổi? | Phát hiện có cần nhãn thật (*Ground Truth*) không? | Công cụ / Chỉ số phát hiện |
| :--- | :--- | :---: | :--- |
| **Data Drift (Covariate Shift)** | Phân phối đầu vào $P(X)$ đổi; quy luật $P(Y \mid X)$ **không đổi**. | **Không cần nhãn** (phát hiện tức thì) | PSI, KS-Test, KL / JS Divergence, Wasserstein Distance |
| **Concept Drift** | Quy luật liên kết $P(Y \mid X)$ **đổi nghĩa**; $P(X)$ có thể vẫn như cũ. | **Cần nhãn thật** (hoặc proxy KPI / phản hồi người dùng) | Theo dõi F1/Precision/Recall theo cửa sổ trượt, ADWIN, Page-Hinkley |
| **Label Drift (Prior Shift)** | Tỷ lệ phân bố nhãn mục tiêu $P(Y)$ thay đổi. | Có (hoặc phát hiện gián tiếp qua $\hat{P}(Y)$) | Theo dõi tỷ lệ lớp dự đoán & nhãn thực |
| **Upstream / Schema Drift** | Lỗi pipeline/hợp đồng dữ liệu thượng nguồn (đổi đơn vị, tăng `NULL`, đổi enum). | **Không cần nhãn** | Data Contracts, Schema Validation (*Great Expectations / Pandera*) |

---

## 5. Tóm tắt Nhanh: Shadow vs Canary vs A/B vs Blue-Green

| Chiến lược | Người dùng có thấy kết quả Model mới không? | Mục tiêu chính | Rủi ro cho người dùng |
| :--- | :---: | :--- | :---: |
| **Shadow Testing (Dark Launch)** | **KHÔNG (0%)** — chỉ nhân bản traffic chạy ngầm | Kiểm tra stability, latency, memory và so sánh dự đoán trên traffic thật | **Bằng 0** |
| **Canary Release** | **Có — tăng dần** (`1% -> 5% -> 25% -> 100%`) | Giới hạn bán kính lỗi (*blast radius*) khi mở dần ra Production | **Thấp (được kiểm soát)** |
| **A/B Testing** | **Có — chia ngẫu nhiên 2 nhóm** (A vs B) | Đo lường tác động **KPI kinh doanh** (CTR, doanh thu) có ý nghĩa thống kê | **Trung bình** |
| **Blue-Green Deployment** | **Có — chuyển 100% ngay lập tức** (Blue $\leftrightarrow$ Green) | Không downtime và **rollback cực nhanh** trong vài giây | **Cao tức thời nếu bug nghiệp vụ tinh vi** |

---

## 6. Top 15 Bẫy Đề thi ISTQB CT-AI v2.0 Hay Gặp Nhất

> [!CAUTION]
> Đọc kỹ 15 chiếc bẫy dưới đây trước khi bước vào làm Mock Exam — ít nhất 8–10 câu trong đề thi thật sẽ đánh trực tiếp vào các điểm nhầm lẫn này!

1. **Bẫy "Accuracy cao = Mô hình tốt":**
   - *Bẫy:* Đề cho dữ liệu mất cân bằng (ví dụ: 99% hợp lệ, 1% gian lận) và mô hình đạt `Accuracy = 99%`.
   - *Sự thật:* Một mô hình đoán **100% là hợp lệ** vẫn đạt `Accuracy = 99%` nhưng `Recall = 0%`! Với dữ liệu mất cân bằng, luôn dùng **Precision, Recall, F1-score, PR-AUC**.
2. **Bẫy "Xóa cột nhạy cảm (giới tính/chủng tộc) là hết Bias":**
   - *Sự thật:* Sai! Mô hình vẫn học lại thiên kiến thông qua **Proxy Variables** (mã bưu chính, tên, trường học, hành vi tiêu dùng).
3. **Bẫy nhầm lẫn Representativeness vs Balance:**
   - *Sự thật:* Tập dữ liệu có 0.1% gian lận khớp thực tế là **Representative** (đại diện), nhưng **Imbalanced** (mất cân bằng). Đừng đánh đồng hai khái niệm này!
4. **Bẫy "Dùng Test Set để tinh chỉnh Hyperparameters / Threshold":**
   - *Sự thật:* **Validation Set** mới là tập dùng để tinh chỉnh *Hyperparameters, Model Selection, Early Stopping, Threshold*. **Test Set** chỉ dùng **1 lần cuối cùng** để đánh giá khách quan!
5. **Bẫy "Scale / Impute / SMOTE trước khi chia Train-Test":**
   - *Sự thật:* Gây **Data Leakage** nghiêm trọng! Luôn **Split trước**, chỉ `fit()` trên Train Set, rồi `transform()` trên Val và Test.
6. **Bẫy "Metamorphic Testing Pass = Không còn lỗi":**
   - *Sự thật:* Pass mọi *Metamorphic Relations* **không chứng minh** mô hình hoàn hảo (ví dụ: mô hình trả hằng số luôn pass MR bất biến). Ngược lại, **Fail một MR chứng minh chắc chắn có defect**!
7. **Bẫy "Shadow Testing đo được tỷ lệ click (CTR) của người dùng":**
   - *Sự thật:* **KHÔNG!** Trong Shadow Testing, người dùng **không nhìn thấy** kết quả của mô hình mới nên không thể đo hành vi/tương tác người dùng (muốn đo CTR/doanh thu phải dùng **A/B Testing** hoặc **Canary**).
8. **Bẫy nhầm Data Drift với Concept Drift:**
   - *Mẹo nhớ:* **Data Drift** = đối tượng đầu vào $X$ đổi phân phối; **Concept Drift** = bản chất quy luật $X \rightarrow Y$ đổi nghĩa (ví dụ: thủ đoạn lừa đảo mới, thay đổi sở thích do khủng hoảng).
9. **Bẫy "Kiểm thử LLM bằng Exact String Match & nhầm CT-AI v2.0 với CT-GenAI":**
   - *Sự thật:* Trong **Chương 4 (Testing AI-Based Systems)** của CT-AI v2.0, LLM mang tính không tất định (*non-deterministic*) và chịu **Test Oracle Problem** — không so khớp chuỗi cứng 100% mà phải kết hợp *Semantic Equivalence*, *Rubric/LLM-as-a-Judge*, *Pseudo-oracles (Differential Testing)* và *Red Teaming*. (Các chủ đề dùng AI *hỗ trợ* kiểm thử như Self-healing/sinh test case đã được tách sang chứng chỉ **ISTQB CT-GenAI**!).
10. **Bẫy "AI Effect" (Chương 1):**
    - *Sự thật:* **AI Effect** là hiện tượng khi một công nghệ AI đã giải quyết thành công bài toán và trở nên phổ biến (như OCR, tìm đường GPS, chơi cờ), xã hội không còn gọi nó là "AI thật sự" nữa mà xem là tính toán thông thường.
11. **Bẫy "Reward Hacking & Side Effects" (Chương 2):**
    - *Sự thật:* **Reward Hacking** (đặc trưng của *Reinforcement Learning*) xảy ra khi agent tìm lỗ hổng trong hàm thưởng để tối đa hóa điểm số mà không đạt mục tiêu thực tế con người mong muốn (ví dụ: robot dọn nhà cố tình đổ rác ra để nhặt lại kiếm điểm thưởng).
12. **Bẫy "Xác suất phân biệt Precision vs Recall khi chỉnh Threshold":**
    - *Sự thật:* Hạ Threshold = dễ dãi đoán Positive = bắt được nhiều hơn (**Recall tăng**) nhưng báo nhầm nhiều hơn (**Precision giảm**). Rất nhiều thí sinh bị lộn ngược hai chiều này khi căng thẳng!
13. **Bẫy "LLM dùng RAG thì không bao giờ bị Hallucination":**
    - *Sự thật:* Sai! RAG **giảm thiểu** Hallucination nhưng không xóa bỏ 100%. Nếu *Retrieval* trả sai đoạn văn hoặc *Generation* không tuân thủ ngữ cảnh (*poor faithfulness*), LLM vẫn bịa thông tin hoặc bịa trích dẫn (*fake citations*).
14. **Bẫy "Training-Serving Skew vs Overfitting":**
    - *Sự thật:* Nếu mô hình tốt trên Test Set offline nhưng tệ ngay khi gọi qua API ở Staging/Production trên chính dữ liệu tương tự $\Rightarrow$ kiểm tra ngay **Training-Serving Skew** (sai lệch logic preprocessing/đơn vị giữa offline và online), không vội kết luận Overfitting!
15. **Bẫy điểm đạt CT-AI v2.0:**
    - *Sự thật:* Tổng điểm là **44 điểm** (không phải 40!). Ngưỡng 65% của 44 là `28.6` $\Rightarrow$ **Bắt buộc đạt tối thiểu 29 / 44 điểm** (`28/44 = 63.64%` là RỚT!). Đừng bỏ phí 4 câu K3 trị giá 2 điểm mỗi câu!

---

> **Sẵn sàng thử sức?** [Bắt đầu Đề thi Thử số 01 (40 câu / 44 điểm)](./mock-exam-01.md) | [Đề thi Thử số 02 (40 câu / 44 điểm)](./mock-exam-02.md)
