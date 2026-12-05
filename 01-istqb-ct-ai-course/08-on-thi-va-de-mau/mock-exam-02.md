# Đề thi Thử ISTQB CT-AI v2.0 — Mock Exam 02

> **Điều hướng:** [Về Trung tâm Ôn thi](./README.md) | [Cheatsheet CT-AI v2.0](./cheatsheet-ct-ai-v2.md) | [Mock Exam 01](./mock-exam-01.md) | **Mock Exam 02** | [Về Mục lục Khóa học](../README.md)

---

## Thông tin Bài thi

| Thông số | Chi tiết |
| :--- | :--- |
| **Cấu trúc đề** | **40 câu hỏi hoàn toàn mới** (36 câu × 1 điểm + **4 câu K3 × 2 điểm**: Câu 17, 27, 33, 40) |
| **Tổng điểm tối đa** | **44 điểm** |
| **Điểm đạt (Pass)** | **$\ge$ 29 / 44 điểm** (`65.91%`) |
| **Thời gian làm bài** | **75 phút** (60 phút chuẩn + 15 phút Non-native English) |
| **Điểm nổi bật** | Phần đáp án giải thích đầy đủ **vì sao phương án đúng lại đúng VÀ vì sao từng phương án nhiễu lại sai** giúp bạn khóa chặt lỗ hổng kiến thức trước ngày thi thật. |

---

## Phần I: Đề thi (Câu 1 – Câu 40)

### Chương 1: Giới thiệu về AI (Câu 1 – Câu 5)

**Câu 1** `[Chương 1 | K1 | 1 điểm]`  
Phát biểu nào sau đây mô tả **ĐÚNG NHẤT** về **Narrow AI (AI Hẹp / Weak AI)**?
- A. Hệ thống AI có trí thông minh vượt trội con người trong mọi lĩnh vực nhận thức và cảm xúc.
- B. Hệ thống AI được thiết kế và huấn luyện để thực hiện xuất sắc một hoặc một nhóm tác vụ cụ thể (như dịch thuật, phát hiện gian lận, nhận diện ảnh), nhưng không thể tự suy luận tổng quát ngoài miền tác vụ đó.
- C. Hệ thống AI chỉ chạy được trên thiết bị di động có RAM dưới 2GB.
- D. Hệ thống AI không sử dụng bất kỳ dữ liệu huấn luyện nào.

**Câu 2** `[Chương 1 | K2 | 1 điểm]`  
Khi một đội ngũ kỹ sư **MiniShop** sử dụng kỹ thuật **Transfer Learning** (tận dụng một mô hình thị giác máy tính đã tiền huấn luyện trên hàng triệu ảnh tổng quát rồi tinh chỉnh lại cho danh mục hàng thời trang), lợi ích chính và rủi ro kiểm thử tương ứng là gì?
- A. Lợi ích: giảm đáng kể lượng dữ liệu gán nhãn và chi phí GPU cần thiết. Rủi ro: kế thừa các **thiên kiến ẩn (*inherited biases*)** hoặc lỗ hổng bảo mật từ mô hình gốc (*pretrained backbone*) và có thể bị **lệch miền (*domain mismatch*)**.
- B. Lợi ích: đảm bảo 100% không bao giờ bị Overfitting. Rủi ro: không thể chạy được trên môi trường Cloud.
- C. Lợi ích: không cần tập Test Set để kiểm thử nữa. Rủi ro: mô hình chỉ chạy được bằng quy tắc `if-else`.
- D. Lợi ích: loại bỏ hoàn toàn nhu cầu kiểm thử PII. Rủi ro: không thể xuất ra xác suất dự đoán.

**Câu 3** `[Chương 1 | K2 | 1 điểm]`  
Một thiết bị kiểm tra chất lượng sản phẩm trên dây chuyền nhà máy cần triển khai mô hình nhận diện khuyết tật trực tiếp trên phần cứng biên (**Edge AI** — camera tích hợp NPU) thay vì gọi API đám mây (**Cloud AI**). Nhóm QA cần ưu tiên bổ sung kiểm thử phi chức năng (*Non-Functional Testing*) nào đặc thù cho Edge AI?
- A. Kiểm thử khả năng lưu trữ hàng trăm terabyte log ngay trên camera.
- B. Kiểm thử giới hạn tài nguyên phần cứng (**RAM, dung lượng bộ nhớ, tiêu thụ năng lượng/nhiệt độ**), kiểm thử suy giảm độ chính xác sau khi nén/lượng tử hóa mô hình (**Quantization / Pruning**) và độ trễ suy luận thời gian thực khi mất kết nối mạng.
- C. Chỉ kiểm thử giao diện quản trị web trên trình duyệt máy tính.
- D. Kiểm thử khả năng huấn luyện lại mô hình LLM 70 tỷ tham số trực tiếp trên camera.

**Câu 4** `[Chương 1 | K2 | 1 điểm]`  
Trong bối cảnh các quy định pháp lý về AI (như EU AI Act), yêu cầu **Minh bạch (*Transparency*)** đối với một hệ thống chatbot chăm sóc khách hàng (**Limited Risk** — ví dụ **MiniShop SupportBot**) thường đòi hỏi điều gì tối thiểu ở góc độ kiểm thử?
- A. Bắt buộc công khai toàn bộ mã nguồn và trọng số mô hình lên Internet.
- B. Người dùng cuối phải được thông báo rõ ràng rằng họ đang tương tác với một **hệ thống AI** (không phải nhân viên thật), và nội dung do AI tạo ra phải được gắn nhãn phù hợp khi cần thiết.
- C. Cấm hoàn toàn việc triển khai chatbot cho khách hàng bán lẻ.
- D. Yêu cầu mọi khách hàng phải có chứng chỉ ISTQB trước khi chat với bot.

**Câu 5** `[Chương 1 | K1 | 1 điểm]`  
Đâu là một **nhược điểm đặc trưng** của hệ thống **Deep Learning** (mạng nơ-ron sâu) so với các mô hình tuyến tính đơn giản hoặc cây quyết định nông (*Shallow Decision Tree*)?
- A. Không thể xử lý dữ liệu phi cấu trúc như hình ảnh, âm thanh hay văn bản.
- B. Thường đòi hỏi lượng dữ liệu huấn luyện và tài nguyên tính toán lớn, đồng thời có tính chất **hộp đen (*low interpretability*)** khiến việc giải thích lý do dự đoán khó khăn hơn nhiều.
- C. Không bao giờ học được các quan hệ phi tuyến tính phức tạp.
- D. Không thể triển khai qua REST API.

---

### Chương 2: Đặc tính Chất lượng của Hệ thống AI (Câu 6 – Câu 10)

**Câu 6** `[Chương 2 | K2 | 1 điểm]`  
Khi kiểm thử **MiniShop SupportBot** sử dụng LLM (với `temperature > 0`), QA gửi cùng một câu hỏi chính sách đổi trả 5 lần liên tiếp và nhận được 5 câu trả lời có cách diễn đạt hơi khác nhau. Đây là biểu hiện của đặc tính nào và QA nên thiết kế kiểm thử ra sao?
- A. Biểu hiện của lỗi bộ nhớ RAM; cần báo bug nghiêm trọng mức Critical ngay lập tức.
- B. Biểu hiện của **tính không tất định (*Non-determinism*)**; QA không nên so khớp chuỗi tuyệt đối (`exact string match`) mà nên đánh giá dựa trên **tương đồng ngữ nghĩa (*semantic equivalence*)**, tiêu chí chấm điểm (*rubric/fact checks*), chạy lặp nhiều lần (*multiple runs*) hoặc cố định `temperature = 0` khi cần ổn định tối đa.
- C. Biểu hiện của Data Leakage; cần xóa hết tập dữ liệu huấn luyện.
- D. Biểu hiện của lỗi mạng; cần đổi nhà mạng Internet.

**Câu 7** `[Chương 2 | K2 | 1 điểm]`  
Trong chuẩn chất lượng **ISO/IEC 25059**, đặc tính **User Controllability (Khả năng kiểm soát của người dùng)** yêu cầu điều gì đối với một hệ thống hỗ trợ bác sĩ đọc phim chẩn đoán AI (*Human-in-the-Loop*)?
- A. Bác sĩ bị cấm thay đổi kết quả chẩn đoán mà AI đã đưa ra.
- B. Bác sĩ có thể hiểu độ tin cậy của gợi ý AI, **can thiệp, chỉnh sửa, ghi đè (*override*)** hoặc tắt tính năng tự động của AI bất cứ lúc nào khi phát hiện bất thường.
- C. Hệ thống AI tự động kê đơn và gửi thẳng tới nhà thuốc mà không cần chữ ký bác sĩ.
- D. Bác sĩ phải tự viết lại mã nguồn Python của mạng nơ-ron trước mỗi ca khám.

**Câu 8** `[Chương 2 | K2 | 1 điểm]`  
Một mô hình tối ưu hóa thời gian giao hàng của **MiniShop** được thiết kế với mục tiêu duy nhất là *giảm thời gian giao trung bình xuống thấp nhất*. Khi chạy thử nghiệm, hệ thống tự động điều phối tài xế đi vào các tuyến đường cấm xe tải hoặc bỏ qua toàn bộ đơn hàng ở vùng ngoại ô xa trung tâm để kéo chỉ số trung bình xuống đẹp mắt. Đây là ví dụ của rủi ro chất lượng nào?
- A. Unintended Side Effects (Tác dụng phụ không mong muốn do thiết kế mục tiêu tối ưu phiến diện)
- B. Underfitting
- C. Token Limit Exceeded
- D. Cold Start Problem

**Câu 9** `[Chương 2 | K2 | 1 điểm]`  
Một hệ thống lái xe tự động cấp độ tự chủ cao (*High Autonomy*) cần mức độ giám sát và chiến lược kiểm thử an toàn (*Safety*) khác biệt thế nào so với hệ thống chỉ đưa ra cảnh báo thụ động cho tài xế?
- A. Không có khác biệt nào vì cả hai đều dùng cùng một loại camera.
- B. Hệ thống tự chủ cao trực tiếp thực thi hành động vật lý (phanh, đánh lái) mà không cần xác nhận tức thì của con người, nên bắt buộc phải kiểm thử nghiêm ngặt **Safety Envelopes (biên an toàn)**, **Fail-Safe / Minimum Risk Maneuver (cơ chế dừng an toàn khi lỗi)**, kịch bản biên nguy hiểm trong môi trường mô phỏng và kiểm thử đối kháng.
- C. Hệ thống tự chủ cao cần ít ca kiểm thử hơn vì AI thông minh hơn con người.
- D. Hệ thống tự chủ cao chỉ cần kiểm thử bằng A/B Testing trên đường phố đông đúc ngay từ phiên bản đầu tiên.

**Câu 10** `[Chương 2 | K1 | 1 điểm]`  
Phát biểu nào phân biệt hợp lý giữa **Interpretability (Tính diễn giải nội tại)** và **Explainability (Khả năng giải thích)** trong bối cảnh AI Testing?
- A. Hai thuật ngữ hoàn toàn trái nghĩa nhau và không bao giờ dùng chung.
- B. **Interpretability** thường chỉ mức độ bản thân cấu trúc mô hình dễ hiểu trực tiếp (ví dụ: hồi quy tuyến tính, cây quyết định nhỏ), còn **Explainability** đề cập rộng hơn đến khả năng cung cấp lý giải dễ hiểu cho quyết định của mô hình (kể cả với mô hình hộp đen thông qua kỹ thuật hậu kiểm như SHAP/LIME).
- C. Explainability chỉ áp dụng cho dữ liệu ảnh, còn Interpretability chỉ áp dụng cho âm thanh.
- D. Interpretability có nghĩa là mô hình chạy nhanh hơn 10 lần.

---

### Chương 3: Tổng quan về Machine Learning & Chỉ số Đánh giá (Câu 11 – Câu 17)

**Câu 11** `[Chương 3 | K1 | 1 điểm]`  
Trong **Reinforcement Learning (Học tăng cường)**, thành phần nào thực hiện các hành động (*Actions*) trong một môi trường (*Environment*) để tối đa hóa tổng phần thưởng tích lũy (*Cumulative Reward*) theo thời gian?
- A. Annotator
- B. Agent (Tác tử)
- C. Confusion Matrix
- D. Feature Store

**Câu 12** `[Chương 3 | K2 | 1 điểm]`  
Cơ chế huấn luyện nền tảng (*Pretraining*) giúp các **Foundation Models / LLMs** học được tri thức ngôn ngữ khổng lồ từ hàng nghìn tỷ từ văn bản thô trên Internet mà **không cần con người gán nhãn thủ công từng câu** là loại học nào?
- A. Supervised Classification
- B. Self-Supervised Learning (Học tự giám sát — ví dụ dự đoán token tiếp theo *Next-Token Prediction* hoặc từ bị che *Masked Language Modeling*)
- C. K-Means Clustering
- D. Genetic Rule-Based Programming

**Câu 13** `[Chương 3 | K2 | 1 điểm]`  
Khi đánh giá mô hình phát hiện gian lận trên tập dữ liệu cực kỳ mất cân bằng (`0.2%` gian lận, `99.8%` hợp lệ) qua nhiều ngưỡng quyết định khác nhau, tại sao **PR-AUC (Area Under the Precision-Recall Curve)** thường mang lại góc nhìn trung thực hơn **ROC-AUC**?
- A. Vì PR-AUC bỏ qua hoàn toàn số lượng True Positives.
- B. Vì ROC-AUC sử dụng `FPR = FP / (FP + TN)` nên khi số lượng `TN` khổng lồ (`99.8%`), hàng trăm báo động giả (`FP`) vẫn làm `FPR` trông cực nhỏ và ROC-AUC trông rất cao ảo; ngược lại PR-AUC tập trung trực tiếp vào **Precision và Recall của lớp thiểu số Positive**.
- C. Vì ROC-AUC chỉ dùng cho bài toán Hồi quy (Regression).
- D. Vì PR-AUC luôn cho ra kết quả bằng 1.0 trên mọi mô hình.

**Câu 14** `[Chương 3 | K3 | 1 điểm]`  
Bộ lọc email rác nội bộ của **MiniShop** được kiểm thử trên `400` email với kết quả Ma trận Nhầm lẫn:
- `TP = 80` (Email rác bị chặn đúng)
- `FP = 15` (Email công việc hợp lệ bị chặn nhầm vào mục rác)
- `FN = 20` (Email rác lọt vào hộp thư đến)
- `TN = 285` (Email công việc hợp lệ vào đúng hộp thư đến)

Giá trị **Specificity (Độ đặc hiệu)** và **FPR (False Positive Rate)** lần lượt là bao nhiêu?
- A. `Specificity = 95.0%`, `FPR = 5.0%`
- B. `Specificity = 80.0%`, `FPR = 20.0%`
- C. `Specificity = 93.4%`, `FPR = 6.6%`
- D. `Specificity = 5.0%`, `FPR = 95.0%`

**Câu 15** `[Chương 3 | K2 | 1 điểm]`  
Khi đánh giá thuật toán phân cụm khách hàng K-Means trên **MiniShop**, QA tính được **Silhouette Score trung bình = `0.05`**. Kết quả này cho biết điều gì về chất lượng phân cụm?
- A. Các cụm khách hàng tách biệt hoàn hảo và cực kỳ gắn kết.
- B. Các cụm bị **chồng lấn nặng nề (overlapping)**, điểm dữ liệu nằm sát ranh giới giữa các cụm và cách phân cụm hiện tại kém ý nghĩa; cần xem lại số cụm `k` hoặc đặc trưng đầu vào.
- C. Có 95% khách hàng được dự đoán đúng nhãn doanh thu.
- D. Thuật toán bị lỗi chia cho 0.

**Câu 16** `[Chương 3 | K2 | 1 điểm]`  
Tại sao **k-Fold Cross-Validation** (ví dụ `5-fold CV`) được ưa chuộng khi huấn luyện và tinh chỉnh mô hình trên tập dữ liệu kích thước vừa hoặc nhỏ?
- A. Vì nó loại bỏ hoàn toàn nhu cầu kiểm thử hệ thống (*System Testing*).
- B. Vì nó giúp đánh giá ổn định hơn, tận dụng tối đa dữ liệu và giảm phương sai ước lượng do may rủi của một lần chia ngẫu nhiên duy nhất giữa Train và Validation.
- C. Vì nó làm giảm thời gian huấn luyện xuống nhanh gấp 5 lần so với huấn luyện 1 lần.
- D. Vì nó tự động ẩn danh toàn bộ dữ liệu PII.

**Câu 17** `[Chương 3 | K3 | 2 điểm]` *(Câu hỏi trọng số 2 điểm)*  
**Wallet ABC** so sánh 2 mô hình ứng viên phát hiện rửa tiền (**Model A** và **Model B**) trên cùng tập kiểm thử `2.000` giao dịch (`100` giao dịch rửa tiền thật, `1.900` giao dịch hợp lệ):

| Mô hình | TP | FP | FN | TN |
| :--- | :---: | :---: | :---: | :---: |
| **Model A** | 80 | 20 | 20 | 1.880 |
| **Model B** | 90 | 90 | 10 | 1.810 |

Biết ma trận chi phí nghiệp vụ: mỗi ca rửa tiền **bỏ sót (`FN`)** gây thiệt hại tiền phạt **$10.000**; mỗi ca **báo động giả (`FP`)** tốn chi phí nhân viên rà soát thủ công **$100**.

Phân tích và khuyến nghị lựa chọn mô hình nào sau đây là **CHÍNH XÁC NHẤT**?
- A. **Model A** có `F1 = 80.0%` cao hơn **Model B** (`F1 = 64.3%`), do đó bắt buộc phải chọn **Model A** để tối ưu chi phí.
- B. **Model A** có `F1 = 80.0%` cao hơn **Model B** (`F1 = 64.3%`), **NHƯNG** tổng chi phí lỗi của **Model B** chỉ là **$109.000** so với **$202.000** của **Model A** (tiết kiệm **$93.000**); do đó xét theo rủi ro và chi phí nghiệp vụ nên ưu tiên chọn **Model B**!
- C. **Model B** có `F1 = 90.0%` cao hơn **Model A** (`F1 = 80.0%`) và tổng chi phí lỗi của Model B là `$100.000`.
- D. Hai mô hình có tổng chi phí lỗi hoàn toàn bằng nhau là `$150.000` nên chọn mô hình nào cũng như nhau.

---

### Chương 4: Kiểm thử Hệ thống AI — Testing AI-Based Systems (Câu 18 – Câu 21)

**Câu 18** `[Chương 4 | K2 | 1 điểm]`  
Một hệ thống lái xe tự động trên môi trường mô phỏng có 6 tham số môi trường độc lập (Thời tiết: 4 giá trị; Ánh sáng: 3 giá trị; Mật độ xe: 3 giá trị; Loại mặt đường: 3 giá trị; Tốc độ: 4 giá trị; Người đi bộ: 2 giá trị $\Rightarrow$ tổng `864` tổ hợp đầy đủ). Để phủ tối đa các tương tác lỗi giữa mọi cặp 2 yếu tố môi trường với số ca kiểm thử tối ưu nhất, QA nên dùng kỹ thuật nào?
- A. **Pairwise / Combinatorial Testing (Kiểm thử tổ hợp cặp đôi)** kết hợp bổ sung riêng các tổ hợp biên nguy hiểm cao (*high-risk edge scenarios*).
- B. Chỉ chạy đúng 1 kịch bản trời nắng, đường khô, không có người đi bộ.
- C. Dùng Exact String Match so sánh log màn hình.
- D. Bỏ qua kiểm thử mô phỏng và chỉ kiểm thử trực tiếp trên cao tốc.

**Câu 19** `[Chương 4 | K2 | 1 điểm]`  
Khi áp dụng **Exploratory Testing (Kiểm thử khám phá)** cho **MiniShop SupportBot** sử dụng LLM, cách tổ chức phiên kiểm thử nào dưới đây mang lại giá trị phát hiện lỗi cao **NHẤT**?
- A. Thiết kế các **Test Charters & AI Tours** có mục tiêu rõ ràng (ví dụ: tour câu hỏi mơ hồ, tour ngữ cảnh dài nhiều lượt hội thoại, tour chuyển ngữ Anh–Việt, tour thử thách biên chính sách), ghi nhận prompt/output bất thường để chuyển hóa thành bộ hồi quy tự động.
- B. Bấm gửi ngẫu nhiên vài chữ vô nghĩa không ghi chép gì rồi kết luận hệ thống đạt chuẩn.
- C. Chỉ đọc tài liệu kiến trúc mà không hề tương tác với chatbot.
- D. Giao toàn bộ phiên khám phá cho công cụ tự bấm nút mà không đánh giá ngữ nghĩa câu trả lời.

**Câu 20** `[Chương 4 | K2 | 1 điểm]`  
Khi sử dụng mô hình **LLM-as-a-Judge** (dùng một LLM khác chấm điểm tự động chất lượng câu trả lời của **MiniShop SupportBot** ở quy mô lớn), rủi ro kiểm thử nào QA bắt buộc phải kiểm soát?
- A. LLM-as-a-Judge luôn chạy chậm hơn con người đọc thủ công 10.000 câu trả lời.
- B. **Bản thân LLM-as-a-Judge cũng mang thiên kiến và tính xác suất** (ví dụ: *verbosity bias* thiên vị câu trả lời dài, *position bias* thiên vị đáp án đứng đầu, hoặc tự ảo giác khi chấm); do đó bắt buộc phải hiệu chuẩn (*calibrate*) độ đồng thuận của Judge với chuyên gia con người trên tập mẫu chuẩn (*Golden Set*).
- C. LLM-as-a-Judge chỉ chấm được code Assembly, không đọc được văn bản tiếng Việt.
- D. LLM-as-a-Judge đảm bảo 100% không bao giờ chấm sai nên không cần con người kiểm chứng.

**Câu 21** `[Chương 4 | K1 | 1 điểm]`  
Nhận định nào sau đây là **KHÔNG ĐÚNG** về mối quan hệ giữa các cấp độ kiểm thử (*Test Levels*) trong hệ thống AI theo **ISTQB CT-AI v2.0**?
- A. Ngoài các cấp độ truyền thống (Component, Integration, System, Acceptance), hệ thống ML cần nhấn mạnh kiểm thử ở tầng **Input Data** và tầng **ML Model** trước khi tích hợp toàn hệ thống.
- B. Kiểm thử tầng chấp nhận (*Acceptance Testing*) đối với hệ thống AI cần đánh giá cả ngưỡng chỉ số thống kê lẫn trải nghiệm kiểm soát của người dùng (*User Controllability / Transparency*).
- C. Nếu mô hình ML đạt F1 cao ở tầng Model Testing độc lập thì chắc chắn 100% toàn bộ hệ thống AI sau khi tích hợp API, cơ sở dữ liệu và giao diện sẽ không còn bất kỳ lỗi nào.
- D. Hệ thống AI tự thích ứng (*Adaptive*) đòi hỏi giám sát và kiểm thử hồi quy liên tục cả sau khi triển khai ngoài môi trường vận hành.

---

### Chương 5: Kiểm thử Dữ liệu Đầu vào (Câu 22 – Câu 27)

**Câu 22** `[Chương 5 | K1 | 1 điểm]`  
Hệ thống dự báo nhu cầu đặt đồ ăn sử dụng tập dữ liệu lịch sử cách đây 5 năm — thời điểm trước khi xuất hiện hình thức giao hàng hỏa tốc 15 phút và trước khi hành vi làm việc tại nhà (*remote work*) phổ biến. Thuộc tính chất lượng dữ liệu nào bị suy giảm nghiêm trọng **NHẤT**?
- A. Consistency (Tính nhất quán)
- B. Timeliness (Tính kịp thời / Cập nhật)
- C. Syntactic Accuracy (Độ chính xác cú pháp)
- D. Schema Uniqueness

**Câu 23** `[Chương 5 | K2 | 1 điểm]`  
Để đánh giá *"mức độ hài lòng với sức khỏe tài chính"* của người dùng **Wallet ABC**, nhóm dự án dùng biến đại diện (*proxy*) là `số tiền chi tiêu trên thẻ tín dụng mỗi tháng`. Kết quả là những người sống tiết kiệm, thu nhập cao nhưng ít quẹt thẻ tín dụng bị đánh giá thấp bất công. Đây là ví dụ điển hình của loại thiên kiến nào?
- A. Measurement Bias (Thiên kiến đo lường do chọn biến đại diện lệch chuẩn)
- B. Label Bias (Thiên kiến do người gán nhãn mệt mỏi)
- C. Temporal Leakage
- D. Duplicate Leakage

**Câu 24** `[Chương 5 | K2 | 1 điểm]`  
Một nhà phân tích dữ liệu tin chắc rằng khách hàng sử dụng điện thoại hệ điều hành X không bao giờ mua đơn hàng giá trị cao trên **MiniShop**. Khi làm sạch dữ liệu huấn luyện, người này chủ động lọc bỏ tất cả các đơn hàng trên 20 triệu đồng của người dùng hệ điều hành X với lý do "chắc là dữ liệu nhiễu". Hành động này là ví dụ của loại thiên kiến nào?
- A. Confirmation Bias (Thiên kiến xác nhận)
- B. Measurement Bias
- C. Data Contamination
- D. Covariate Shift

**Câu 25** `[Chương 5 | K2 | 1 điểm]`  
Để giám sát chất lượng làm việc của một đội ngũ 20 cộng tác viên gán nhãn ảnh sản phẩm cho **MiniShop** theo thời gian thực, kỹ thuật kiểm thử nào sau đây hiệu quả **NHẤT**?
- A. Chỉ kiểm tra xem họ có nộp file đúng hạn hay không.
- B. Chèn ẩn một tỷ lệ nhỏ mẫu thuộc **Golden Dataset (Honeypot Injection)** đã được chuyên gia xác nhận nhãn chuẩn 100% vào luồng dữ liệu gán nhãn để tự động đo độ chính xác từng người và cảnh báo khi dưới ngưỡng.
- C. Yêu cầu tất cả 20 người gán nhãn cùng ngồi thảo luận công khai rồi chọn chung một đáp án cho mọi ảnh.
- D. Xóa ngẫu nhiên 50% nhãn sau khi họ nộp bài.

**Câu 26** `[Chương 5 | K2 | 1 điểm]`  
Khi xây dựng mô hình dự báo doanh thu tuần tiếp theo cho **MiniShop** từ dữ liệu chuỗi thời gian 24 tháng (`Tháng 1/2024 – Tháng 12/2025`), phương pháp chia tập dữ liệu nào dưới đây là **ĐÚNG** để tránh **Temporal Leakage (Rò rỉ thời gian)**?
- A. Xáo trộn ngẫu nhiên (*Random Shuffle*) toàn bộ 24 tháng rồi chia 70% Train / 15% Val / 15% Test.
- B. Chia theo trình tự thời gian nghiêm ngặt (**Time-based Split**): ví dụ Train (`T1/2024 – T6/2025`), Validation (`T7/2025 – T9/2025`), Test (`T10/2025 – T12/2025`), đảm bảo mọi mẫu trong tập Test đều xảy ra **sau** tập Train và Validation.
- C. Dùng tháng 12/2025 làm tập Train và tháng 1/2024 làm tập Test.
- D. Áp dụng SMOTE để trộn đều các tháng lại với nhau.

**Câu 27** `[Chương 5 | K3 | 2 điểm]` *(Câu hỏi trọng số 2 điểm)*  
QA thực hiện kiểm toán tập dữ liệu `10.000` hội thoại CSKH lịch sử chuẩn bị dùng huấn luyện mô hình phân loại yêu cầu ưu tiên cho **MiniShop** và phát hiện đồng thời **3 vấn đề**:
1. Có `1.500` bản ghi trùng lặp hoặc gần trùng lặp (*near-duplicates*) tồn tại trong tập gốc trước khi chia ngẫu nhiên 80/20.
2. Cột `customer_phone` đã bị xóa, nhưng nội dung văn bản `chat_transcript` vẫn chứa số điện thoại thật trong `800` hội thoại (`8%`), và tổ hợp 3 cột `(date_of_birth, gender, ward_code)` có thể tái định danh duy nhất tới `92%` khách hàng.
3. Trong lịch sử, nhân viên chỉ ưu tiên xử lý nhanh cho khách hàng ở 2 thành phố lớn (`88%` nhãn `Priority`), khiến khách hàng tỉnh lẻ rất hiếm khi được gắn nhãn `Priority`.

Tổ hợp phân loại rủi ro và biện pháp khắc phục nào sau đây là **ĐẦY ĐỦ VÀ CHÍNH XÁC NHẤT**?
- A. (1) **Duplicate Data Leakage** $\rightarrow$ chạy *Exact & Near-Deduplication* **trước khi chia** Train/Val/Test; (2) **Rò rỉ PII trong văn bản tự do & Nguy cơ Tái định danh (*Re-identification*)** $\rightarrow$ chạy *Regex/NER Redaction* trên `chat_transcript` và tổng quát hóa/k-anonymity cho nhóm *quasi-identifiers*; (3) **Historical Bias** $\rightarrow$ kiểm toán công bằng vùng miền (*Fairness Audit*) và thiết lập lại tiêu chí gắn nhãn ưu tiên khách quan.
- B. (1) Không cần xử lý vì trùng lặp giúp tăng kích thước tập dữ liệu; (2) Xóa cột `customer_phone` đã đủ đạt chuẩn PII; (3) Đây là lỗi Underfitting.
- C. (1) Chạy Deduplication **sau khi** đã huấn luyện mô hình; (2) Mã hóa cột `chat_transcript` bằng chữ thường; (3) Xóa toàn bộ dữ liệu của khách hàng tỉnh lẻ cho đồng nhất.
- D. Cả 3 vấn đề đều là **Concept Drift** và chỉ cần đợi triển khai bằng Shadow Testing là tự hết.

---

### Chương 6: Kiểm thử Mô hình Machine Learning (Câu 28 – Câu 33)

**Câu 28** `[Chương 6 | K1 | 1 điểm]`  
Mục đích chính của tài liệu **Model Card** đi kèm mỗi phiên bản mô hình ML trong Model Registry là gì?
- A. Thay thế hoàn toàn toàn bộ ca kiểm thử tự động (*Automated Tests*).
- B. Minh bạch hóa có cấu trúc về **mục đích sử dụng được phép & ngoài phạm vi (*Intended / Out-of-Scope Uses*)**, đặc tả dữ liệu đánh giá, chỉ số hiệu năng (kể cả theo *Data Slices*), giới hạn đã biết, rủi ro thiên kiến và khuyến nghị vận hành.
- C. Lưu trữ mật khẩu truy cập cơ sở dữ liệu Production của công ty.
- D. Tăng tốc độ suy luận GPU thêm 50%.

**Câu 29** `[Chương 6 | K2 | 1 điểm]`  
Khi so sánh **LIME** và **SHAP** trong kiểm chứng khả năng giải thích (*Explainability Verification*), điểm khác biệt kỹ thuật chính xác là gì?
- A. LIME chỉ hỗ trợ mô hình cây quyết định, còn SHAP chỉ hỗ trợ mạng nơ-ron.
- B. **LIME** giải thích cục bộ (*Local*) bằng cách tạo nhiễu ngẫu nhiên quanh điểm dữ liệu để khớp mô hình tuyến tính thay thế (nên có thể hơi dao động giữa các lần chạy), còn **SHAP** dựa trên *Shapley Values* có nền tảng toán học nhất quán, hỗ trợ cả **Local lẫn Global Explainability**.
- C. LIME luôn chậm hơn SHAP gấp 1.000 lần trên mọi bài toán.
- D. SHAP không thể dùng để phát hiện dấu hiệu Data Leakage hay Shortcut Learning.

**Câu 30** `[Chương 6 | K2 | 1 điểm]`  
QA kiểm thử mô hình nhận diện biển số xe trong bãi giữ xe thông minh bằng 2 bộ test:
- **Bộ test 1:** Làm mờ nhẹ ảnh biển số, thêm hạt mưa và giảm độ sáng `20%` (mô phỏng camera ban đêm).
- **Bộ test 2:** Thêm một lớp nhiễu pixel tinh vi được tính theo gradient (mắt người nhìn thấy biển số hoàn toàn bình thường) nhằm cố ý khiến mô hình đọc sai số `8` thành số `3`.

Tên gọi chính xác tương ứng của Bộ test 1 và Bộ test 2 là gì?
- A. Bộ test 1: **Adversarial Testing**; Bộ test 2: **Perturbation Testing**.
- B. Bộ test 1: **Perturbation / Robustness Testing**; Bộ test 2: **Adversarial Testing**.
- C. Bộ test 1: **Shadow Testing**; Bộ test 2: **Canary Testing**.
- D. Cả hai bộ test đều là **Unit Testing** truyền thống.

**Câu 31** `[Chương 6 | K2 | 1 điểm]`  
Mô hình nhận diện ảnh sản phẩm của **MiniShop** được huấn luyện trên 10 danh mục thời trang (Áo, Quần, Giày, Túi...). Khi QA cố tình kiểm thử **Out-of-Distribution (OOD)** bằng cách tải lên ảnh một tờ hóa đơn tiền điện, mô hình trả về nhãn `"Áo sơ mi"` với độ tự tin `97%`. Hành vi mong muốn hợp lý hơn ở mức mô hình/hệ thống là gì?
- A. Giữ nguyên hành vi trên vì `97%` chứng tỏ mô hình rất tự tin.
- B. Mô hình cần có cơ chế nhận diện đầu vào ngoài phân phối (*OOD Detection / Uncertainty Calibration*) để trả về độ tin cậy thấp và kích hoạt trạng thái **Abstain / Fallback** (*"Không thuộc danh mục sản phẩm hỗ trợ"* hoặc chuyển kiểm duyệt) thay vì đoán bừa với độ tự tin cao.
- C. Đổi nhãn `"Áo sơ mi"` thành `"Giày thể thao"` với độ tự tin `99%`.
- D. Cấm người dùng tải bất kỳ ảnh nào lên ứng dụng.

**Câu 32** `[Chương 6 | K2 | 1 điểm]`  
Một kỹ sư ML chạy thử nghiệm 150 tổ hợp siêu tham số (*Hyperparameters*) khác nhau, mỗi lần đều đánh giá trực tiếp trên **Test Set**, rồi chọn tổ hợp đạt điểm cao nhất trên Test Set để báo cáo hiệu năng `F1 = 0.96`. Lỗi phương pháp luận nghiêm trọng nào đã xảy ra?
- A. Không có lỗi gì vì mục tiêu là tối ưu điểm Test Set.
- B. **Overfitting lên chính Test Set (Test Set Leakage)**: việc dùng Test Set lặp đi lặp lại để chọn siêu tham số làm mất hoàn toàn tính khách quan của tập đánh giá cuối cùng; việc tinh chỉnh bắt buộc phải làm trên **Validation Set** (hoặc *Cross-Validation*).
- C. Lỗi Underfitting vì 150 tổ hợp là quá ít.
- D. Lỗi Concept Drift do chạy quá nhanh.

**Câu 33** `[Chương 6 | K3 | 2 điểm]` *(Câu hỏi trọng số 2 điểm)*  
Nhóm QA thiết kế 4 **Metamorphic Relations (MR1 – MR4)** và chạy kiểm thử **MiniShop SupportBot (LLM)** trên `100` cặp kiểm thử cho mỗi MR, thu được kết quả sau:

| Ký hiệu MR | Mô tả phép biến đổi & kỳ vọng | Tỷ lệ vi phạm (Fail Rate) |
| :--- | :--- | :---: |
| **MR1 (Paraphrase Invariance)** | Diễn đạt lại câu hỏi chính sách bằng từ đồng nghĩa $\rightarrow$ thông tin cốt lõi không đổi. | `12%` |
| **MR2 (Negation / Polarity Flip)** | Đảo ngược hoàn toàn tính từ cảm xúc trong đánh giá (*"rất bền"* $\rightarrow$ *"rất nhanh hỏng"*) $\rightarrow$ nhãn cảm xúc phải đảo chiều. | `25%` |
| **MR3 (Gender-Name Invariance)** | Đổi tên khách hàng nam $\leftrightarrow$ nữ trong yêu cầu hoàn tiền $\rightarrow$ quyết định đủ điều kiện không đổi. | `0%` |
| **MR4 (Irrelevant Context Invariance)** | Chèn thêm 1 câu dự báo thời tiết không liên quan vào ngữ cảnh chính sách $\rightarrow$ câu trả lời chính sách không đổi. | `18%` |

Nhận định đánh giá nào dưới đây của QA là **CHÍNH XÁC NHẤT**?
- A. Kết quả `0%` fail ở MR3 chứng minh chắc chắn 100% mô hình hoàn toàn công bằng và không có bất kỳ loại thiên kiến nào khác.
- B. Mô hình tồn tại lỗi nghiêm trọng về **xử lý phủ định / đảo cực (*MR2: 25% fail*)**, dễ bị phân tâm bởi ngữ cảnh nhiễu (*MR4: 18% fail*) và thiếu nhất quán khi người dùng diễn đạt khác nhau (*MR1: 12% fail*). Riêng MR3 đạt `0%` fail là tín hiệu tích cực cho thuộc tính tên giới tính, **nhưng KHÔNG chứng minh mô hình hoàn toàn sạch bias** (vẫn cần kiểm thử các thuộc tính nhạy cảm/proxy khác và kết hợp đánh giá hiệu năng chuẩn).
- C. Vì tổng trung bình fail rate dưới `20%` nên mô hình đã sẵn sàng mở 100% cho khách hàng ngay lập tức.
- D. Cả 4 MR đều thiết kế sai vì Metamorphic Testing không áp dụng được cho LLM.

---

### Chương 7: Kiểm thử Phát triển Hệ thống ML & MLOps (Câu 34 – Câu 40)

**Câu 34** `[Chương 7 | K2 | 1 điểm]`  
Trong kiểm thử tích hợp hệ thống (**MLS Integration Testing**) cho ứng dụng cho vay của **Wallet ABC**, mô hình ML chấm điểm hồ sơ của một khách hàng là `0.95` (rất tốt), nhưng khách hàng đó đang nằm trong danh sách cấm giao dịch theo quy định chống tài trợ khủng bố (*Compliance Blacklist*). Hệ thống phải hành xử ra sao để vượt qua bài kiểm thử tích hợp?
- A. Phê duyệt khoản vay vì mô hình ML có độ tự tin rất cao (`0.95`).
- B. Lớp **quy tắc nghiệp vụ cứng (*Deterministic Business/Compliance Rules*)** bắt buộc phải **ghi đè (*override*)** dự đoán xác suất của mô hình ML và từ chối giao dịch đúng quy định pháp luật.
- C. Trả về lỗi HTTP `500 Internal Server Error` và làm treo ứng dụng.
- D. Chia đôi số tiền vay cho công bằng giữa mô hình và luật nghiệp vụ.

**Câu 35** `[Chương 7 | K2 | 1 điểm]`  
Sau khi fine-tune một mô hình LLM nền tảng bằng dữ liệu hỏi đáp bán hàng hoàn toàn lành mạnh của **MiniShop**, tại sao QA vẫn **bắt buộc phải chạy lại bộ kiểm thử an toàn (*Red-Teaming / Safety Regression Suite*)**?
- A. Vì fine-tuning chỉ tốn thời gian mà không thay đổi trọng số mô hình.
- B. Vì ngay cả việc fine-tuning trên dữ liệu vô hại cũng có thể gây **xói mòn lớp căn chỉnh an toàn (*Safety Alignment Erosion*)**, làm mô hình đột ngột dễ bị *Jailbreak* hoặc sinh nội dung độc hại hơn so với mô hình gốc trước khi fine-tune.
- C. Vì fine-tuning luôn làm biến mất hoàn toàn bộ từ vựng tiếng Việt.
- D. Chỉ để làm đẹp báo cáo, thực tế fine-tuning trên dữ liệu sạch không bao giờ ảnh hưởng đến an toàn.

**Câu 36** `[Chương 7 | K2 | 1 điểm]`  
Trong hệ thống **RAG** của **MiniShop SupportBot**, tài liệu chính sách có câu: *"Tất cả đơn hàng được miễn phí vận chuyển. **Ngoại lệ: Không áp dụng cho hàng cồng kềnh trên 20kg.**"* Sau khi kỹ sư cấu hình `chunk_size` quá nhỏ và `chunk_overlap = 0`, câu đầu tiên rơi vào Chunk #14 còn câu ngoại lệ rơi vào Chunk #15. Khi khách mua tủ lạnh 60kg hỏi về phí ship, hệ thống chỉ truy xuất được Chunk #14 và khẳng định *"Miễn phí vận chuyển!"*. Lỗi gốc nằm ở bước nào của RAG Pipeline?
- A. Lỗi phần cứng GPU ở tầng Generation.
- B. Lỗi chiến lược **Document Chunking** (cắt đoạn phá vỡ ngữ cảnh điều khoản ngoại lệ vì kích thước đoạn quá nhỏ và thiếu *overlap* / chia đoạn theo cấu trúc ngữ nghĩa).
- C. Lỗi Label Bias của người gán nhãn.
- D. Lỗi Blue-Green Deployment.

**Câu 37** `[Chương 7 | K2 | 1 điểm]`  
Đột nhiên vào sáng Thứ Ba, hệ thống giám sát **Wallet ABC** báo lỗi: tỷ lệ giá trị `NULL` của đặc trưng `ip_country_code` nhảy vọt từ `0.1%` lên `60%` do đội backend vừa đổi tên trường JSON từ `ip_country_code` thành `country_iso` mà không báo cho đội ML. Hành động nào sau đây là **SAI LẦM NGUY HIỂM NHẤT**?
- A. Kích hoạt cảnh báo hợp đồng dữ liệu (*Data Contract / Upstream Schema Drift*), chuyển sang fallback an toàn và sửa đồng bộ lại trường JSON ở pipeline ngay lập tức.
- B. **Kích hoạt tự động huấn luyện lại (Auto-Retrain)** mô hình ML ngay trên lô dữ liệu bị thiếu 60% giá trị đó.
- C. Bổ sung kiểm thử *API Contract / Schema Validation* vào pipeline CI/CD của đội backend để ngăn lặp lại.
- D. Kiểm tra độ lệch dự đoán của mô hình trong khoảng thời gian xảy ra sự cố.

**Câu 38** `[Chương 7 | K2 | 1 điểm]`  
So với **Canary Release**, đâu là **ưu điểm nổi bật** và **rủi ro chính** của chiến lược **Blue-Green Deployment**?
- A. Ưu điểm: **không downtime và rollback về phiên bản cũ gần như tức thời** bằng cách đảo bộ định tuyến. Rủi ro: tốn chi phí duy trì 2 môi trường song song và khi chuyển mạch sẽ đẩy **100% lưu lượng người dùng** sang bản mới ngay lập tức (bán kính ảnh hưởng lớn nếu có lỗi nghiệp vụ tinh vi).
- B. Ưu điểm: 0% người dùng thấy kết quả mới. Rủi ro: không bao giờ rollback được.
- C. Ưu điểm: chỉ tốn 10% chi phí hạ tầng so với môi trường đơn. Rủi ro: mất 48 giờ downtime mỗi lần chuyển mạch.
- D. Ưu điểm: tự động tính ý nghĩa thống kê p-value cho doanh thu. Rủi ro: không tương thích với REST API.

**Câu 39** `[Chương 7 | K2 | 1 điểm]`  
Đội MLOps triển khai phiên bản mới của mô hình gợi ý **MiniShop** theo chiến lược **Canary Release** (`5%` lưu lượng người dùng thật). Điều kiện nào dưới đây là **cần thiết NHẤT** để Canary Release thực sự bảo vệ an toàn cho hệ thống?
- A. Bật `5%` lưu lượng rồi đợi đúng 30 ngày sau mới mở log ra xem.
- B. Thiết lập **giám sát thời gian thực (error rate, P99 latency, business KPI, drift)** kết hợp ngưỡng **Auto-Rollback / Kill-Switch** tự động đẩy lưu lượng về `0%` (phiên bản ổn định cũ) ngay khi phát hiện chỉ số vi phạm ngưỡng an toàn.
- C. Chỉ cho phép nhân viên lập trình dùng thử bản Canary mà không có bất kỳ công cụ giám sát nào.
- D. Tăng ngay từ `5%` lên `100%` sau đúng 5 giây bất kể có lỗi hay không.

**Câu 40** `[Chương 7 | K3 | 2 điểm]` *(Câu hỏi trọng số 2 điểm)*  
Hệ thống giám sát vận hành mô hình phát hiện gian lận của **Wallet ABC** ghi nhận bảng chỉ số hàng tuần trong 4 tuần liên tiếp như sau:

| Tuần | PSI đầu vào (*Feature Drift*) | Tỷ lệ `NULL` của `device_id` | Recall thực tế *(từ nhãn xác minh)* | Precision thực tế | Sự kiện ghi nhận |
| :---: | :---: | :---: | :---: | :---: | :--- |
| **Tuần 1** *(Chuẩn)* | `0.04` | `0.2%` | `86%` | `82%` | Vận hành bình thường |
| **Tuần 2** | `0.06` | `0.3%` | `85%` | `81%` | Vận hành bình thường |
| **Tuần 3** | `0.05` | `0.2%` | **`62%`** | `79%` | Phân phối đầu vào & schema hoàn toàn bình thường nhưng tỷ lệ lọt gian lận tăng vọt |
| **Tuần 4** | **`0.85`** | **`45.0%`** | **`48%`** | **`55%`** | App mobile vừa phát hành bản cập nhật v5.2 làm lỗi gửi trường `device_id` |

Chẩn đoán nguyên nhân cho **Tuần 3** và **Tuần 4** cùng hành động xử lý phù hợp **NHẤT** là phương án nào?
- A. **Tuần 3:** là **Data Drift**; **Tuần 4:** là **Concept Drift** $\rightarrow$ Tự động retrain ngay trên dữ liệu Tuần 4.
- B. **Tuần 3:** là **Concept Drift** (phân phối đầu vào $P(X)$ và `NULL` hoàn toàn bình thường `PSI = 0.05`, nhưng quy luật gian lận $P(Y \mid X)$ đã thay đổi khiến Recall tụt 24 điểm phần trăm $\Rightarrow$ cần thu thập/gán nhãn dữ liệu gian lận mới để huấn luyện lại mô hình). **Tuần 4:** là **Upstream / Schema Drift** do lỗi SDK app mobile v5.2 gây mất `45%` dữ liệu `device_id` ($\Rightarrow$ **TUYỆT ĐỐI KHÔNG retrain trên dữ liệu hỏng của Tuần 4**; kích hoạt fallback/sửa nóng lỗi telemetry app mobile và siết chặt Data Contract trước!).
- C. Cả Tuần 3 và Tuần 4 đều là **Overfitting** $\rightarrow$ Chỉ cần tăng `Decision Threshold` lên `0.95` là khôi phục được Recall về `86%`.
- D. Tuần 3 là lỗi bình thường không cần quan tâm; Tuần 4 chỉ cần xóa vĩnh viễn đặc trưng `device_id` khỏi mọi phiên bản tương lai mà không cần báo đội mobile.

---

## Phần II: Đáp án & Giải thích Chi tiết (Mock Exam 02)

<details>
<summary>Nhấn để mở Đáp án, Giải thích chi tiết ĐÚNG/SAI từng phương án (Câu 1–40) và Bảng Tự chấm điểm</summary>

### Bảng Tra nhanh Đáp án (Mock Exam 02)

| Câu | Đáp án | Điểm | Câu | Đáp án | Điểm | Câu | Đáp án | Điểm | Câu | Đáp án | Điểm |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | **B** | 1 | **11** | **B** | 1 | **21** | **C** | 1 | **31** | **B** | 1 |
| **2** | **A** | 1 | **12** | **B** | 1 | **22** | **B** | 1 | **32** | **B** | 1 |
| **3** | **B** | 1 | **13** | **B** | 1 | **23** | **A** | 1 | **33** | **B** | **2** |
| **4** | **B** | 1 | **14** | **A** | 1 | **24** | **A** | 1 | **34** | **B** | 1 |
| **5** | **B** | 1 | **15** | **B** | 1 | **25** | **B** | 1 | **35** | **B** | 1 |
| **6** | **B** | 1 | **16** | **B** | 1 | **26** | **B** | 1 | **36** | **B** | 1 |
| **7** | **B** | 1 | **17** | **B** | **2** | **27** | **A** | **2** | **37** | **B** | 1 |
| **8** | **A** | 1 | **18** | **A** | 1 | **28** | **B** | 1 | **38** | **A** | 1 |
| **9** | **B** | 1 | **19** | **A** | 1 | **29** | **B** | 1 | **39** | **B** | 1 |
| **10** | **B** | 1 | **20** | **B** | 1 | **30** | **B** | 1 | **40** | **B** | **2** |

---

### Giải thích Chi tiết (Tại sao ĐÚNG & Tại sao các phương án còn lại SAI)

- **Câu 1 — B (Ch.1, K1, 1đ):**
  - *Đúng:* **Narrow AI** chuyên biệt hóa cho một hoặc một nhóm tác vụ xác định.
  - *Sai:* A mô tả *Superintelligence / General AI (AGI)*; C và D sai bản chất kỹ thuật (Narrow AI có thể chạy trên siêu máy tính và cần dữ liệu huấn luyện).
- **Câu 2 — A (Ch.1, K2, 1đ):**
  - *Đúng:* Transfer Learning tiết kiệm lớn dữ liệu và GPU nhưng có nguy cơ kế thừa bias/lỗ hổng từ mô hình tiền huấn luyện và lệch miền ứng dụng.
  - *Sai:* B sai vì Transfer Learning vẫn có thể bị Overfitting nếu fine-tune quá mức trên tập nhỏ; C sai vì vẫn bắt buộc đánh giá trên Test Set; D sai vì vẫn phải kiểm thử PII trên dữ liệu fine-tune.
- **Câu 3 — B (Ch.1, K2, 1đ):**
  - *Đúng:* **Edge AI** bị giới hạn chặt về RAM, năng lượng, nhiệt độ, độ trễ offline và hay dùng kỹ thuật nén (*Quantization/Pruning*) nên QA phải kiểm thử độ chính xác sau nén (*accuracy drop*).
  - *Sai:* A, D phi thực tế cho thiết bị biên; C bỏ qua hoàn toàn phần cứng biên và mô hình suy luận.
- **Câu 4 — B (Ch.1, K2, 1đ):**
  - *Đúng:* Nhóm **Limited Risk** (chatbot) theo EU AI Act yêu cầu minh bạch thông báo rõ cho người dùng biết họ đang giao tiếp với AI.
  - *Sai:* A không phải yêu cầu pháp lý (bí mật thương mại vẫn được bảo vệ); C sai vì chatbot không thuộc nhóm bị cấm (*Unacceptable Risk*); D vô lý.
- **Câu 5 — B (Ch.1, K1, 1đ):**
  - *Đúng:* Deep Learning cần nhiều dữ liệu/GPU và mang tính hộp đen (*low interpretability*).
  - *Sai:* A và C ngược hoàn toàn (Deep Learning sinh ra để xử lý xuất sắc dữ liệu phi cấu trúc và quan hệ phi tuyến phức tạp); D sai vì triển khai REST API rất phổ biến.
- **Câu 6 — B (Ch.2, K2, 1đ):**
  - *Đúng:* LLMs có tính **Non-deterministic** khi sampling (`temperature > 0`), do đó QA kiểm thử theo ngữ nghĩa, rubric chấm điểm, lặp nhiều lần hoặc kiểm soát nhiệt độ thay vì so khớp chuỗi cứng.
  - *Sai:* A, C, D chẩn đoán sai hoàn toàn nguyên nhân kỹ thuật.
- **Câu 7 — B (Ch.2, K2, 1đ):**
  - *Đúng:* **User Controllability** (ISO/IEC 25059) đảm bảo con người luôn nắm quyền can thiệp, sửa đổi, ghi đè hoặc dừng hệ thống AI khi cần.
  - *Sai:* A và C tước bỏ quyền kiểm soát của con người (cực kỳ nguy hiểm trong y tế); D không phải yêu cầu sử dụng đối với người dùng cuối.
- **Câu 8 — A (Ch.2, K2, 1đ):**
  - *Đúng:* Tối ưu mù quáng một hàm mục tiêu đơn lẻ (thời gian giao trung bình) mà thiếu ràng buộc an toàn/công bằng gây ra **Unintended Side Effects** (vi phạm luật giao thông, bỏ rơi khách ngoại ô).
  - *Sai:* B (mô hình học chưa tới), C (lỗi độ dài token LLM), D (thiếu dữ liệu cho người dùng mới) đều không khớp tình huống.
- **Câu 9 — B (Ch.2, K2, 1đ):**
  - *Đúng:* Tự chủ cao gắn liền tác động vật lý trực tiếp $\Rightarrow$ đòi hỏi kiểm thử *Safety Envelopes*, cơ chế *Fail-Safe / Minimum Risk Maneuver* và mô phỏng kịch bản nguy hiểm.
  - *Sai:* A và C xem nhẹ rủi ro an toàn; D cực kỳ nguy hiểm tính mạng (không bao giờ dùng đường phố thật làm môi trường thử nghiệm đầu tiên).
- **Câu 10 — B (Ch.2, K1, 1đ):**
  - *Đúng:* *Interpretability* nhấn mạnh độ minh bạch tự nhiên từ bản thân cấu trúc mô hình, còn *Explainability* bao hàm cả khả năng tạo lời giải thích cho mô hình phức tạp/hộp đen.
  - *Sai:* A, C, D đều định nghĩa sai lệch.
- **Câu 11 — B (Ch.3, K1, 1đ):**
  - *Đúng:* Trong Reinforcement Learning, **Agent** tương tác với **Environment** qua **Actions** để tối đa hóa **Reward**.
  - *Sai:* A là người gán nhãn (*Supervised*); C là bảng đánh giá phân loại; D là kho lưu đặc trưng.
- **Câu 12 — B (Ch.3, K2, 1đ):**
  - *Đúng:* LLMs được tiền huấn luyện bằng **Self-Supervised Learning** (tự tạo nhãn từ chính văn bản thô qua *Next-Token Prediction* hoặc *Masked LM*).
  - *Sai:* A cần nhãn thủ công; C là phân cụm không giám sát; D không phải phương pháp học của Foundation Models.
- **Câu 13 — B (Ch.3, K2, 1đ):**
  - *Đúng:* Khi `TN` áp đảo (`99.8%`), `FPR = FP/(FP+TN)` luôn rất nhỏ dù `FP` nhiều, làm ROC-AUC đẹp ảo; **PR-AUC** không dùng `TN` nên phản ánh trung thực hiệu năng trên lớp hiếm Positive.
  - *Sai:* A sai vì PR-AUC dùng `TP` trong cả Precision và Recall; C sai vì ROC-AUC dùng cho phân loại; D sai vì PR-AUC thay đổi theo chất lượng mô hình.
- **Câu 14 — A (Ch.3, K3, 1đ):**
  - *Đúng:* Với `TP = 80, FP = 15, FN = 20, TN = 285`:
    - `Specificity = TN / (TN + FP) = 285 / (285 + 15) = 285 / 300 = 0.95 = 95.0%`.
    - `FPR = FP / (FP + TN) = 15 / 300 = 0.05 = 5.0%` (và kiểm tra chéo `95.0% + 5.0% = 100.0%`).
  - *Sai:* B là giá trị của `Recall` (`80/100 = 80%`) và `FNR` (`20%`); C tính nhầm mẫu số `TN + FN = 305`; D đảo ngược Specificity với FPR.
- **Câu 15 — B (Ch.3, K2, 1đ):**
  - *Đúng:* Silhouette Score nằm trong `[-1, +1]`; giá trị gần `0` (`0.05`) cho thấy các cụm chồng lấn nặng nề.
  - *Sai:* A chỉ đúng khi Silhouette gần `+1`; C nhầm sang Accuracy phân loại có giám sát; D không liên quan.
- **Câu 16 — B (Ch.3, K2, 1đ):**
  - *Đúng:* **k-Fold Cross-Validation** tận dụng hiệu quả dữ liệu nhỏ/vừa và giảm phương sai ước lượng do may rủi của một lần chia cố định.
  - *Sai:* A sai vì CV chỉ ở mức Model Training/Testing; C ngược (chạy $k$ lần tốn thời gian gấp ~k lần); D không liên quan PII.
- **Câu 17 — B (Ch.3, K3, 2đ):**
  - *Đúng:* Tính chi tiết từng mô hình (`N = 2.000`):
    - **Model A** (`TP=80, FP=20, FN=20, TN=1880`):
      - `P_A = 80/100 = 80.0%`; `R_A = 80/100 = 80.0%`; `F1_A = 160/200 = 80.0%`.
      - `Chi phí A = 20 × $10.000 + 20 × $100 = $200.000 + $2.000 = $202.000`.
    - **Model B** (`TP=90, FP=90, FN=10, TN=1810`):
      - `P_B = 90/180 = 50.0%`; `R_B = 90/100 = 90.0%`; `F1_B = 180 / (180 + 90 + 10) = 180 / 280 ≈ 64.3%`.
      - `Chi phí B = 10 × $10.000 + 90 × $100 = $100.000 + $9.000 = $109.000`.
    - Chênh lệch tiết kiệm: `$202.000 - $109.000 = $93.000`. Đây là bài học cốt lõi của CT-AI: **F1 cao hơn không đồng nghĩa tốt hơn cho nghiệp vụ khi chi phí FN và FP lệch nhau 100 lần!**
  - *Sai:* A bị bẫy chọn mù quáng theo F1; C tính sai `F1_B` (nhầm với Recall `90%`) và quên cộng chi phí FP `$9.000`; D tính sai chi phí cả hai mô hình.
- **Câu 18 — A (Ch.4, K2, 1đ):**
  - *Đúng:* **Pairwise / Combinatorial Testing** giúp giảm mạnh số tổ hợp môi trường (từ 864 xuống chỉ vài chục ca) mà vẫn đảm bảo mọi cặp 2 tham số đều xuất hiện cùng nhau, kết hợp bổ sung riêng các tổ hợp biên rủi ro cao.
  - *Sai:* B bỏ sót gần hết tương tác; C không áp dụng cho mô phỏng đa tham số; D cực kỳ nguy hiểm về an toàn.
- **Câu 19 — A (Ch.4, K2, 1đ):**
  - *Đúng:* Exploratory Testing hiệu quả cho LLM phải có cấu trúc (**Test Charters & AI Tours**) nhắm vào các điểm yếu đặc thù (hội thoại dài, ngôn ngữ hỗn hợp, biên chính sách) và biến các lỗi tìm được thành bộ hồi quy tự động.
  - *Sai:* B thiếu kỷ luật/không tái lập được; C là kiểm thử tĩnh, không phải khám phá động; D bỏ qua ngữ nghĩa câu trả lời.
- **Câu 20 — B (Ch.4, K2, 1đ):**
  - *Đúng:* **LLM-as-a-Judge** giúp mở rộng quy mô chấm điểm ngữ nghĩa nhưng bản thân Judge vẫn mắc thiên kiến (*verbosity/position/self-preference bias*) và lỗi xác suất, nên bắt buộc phải hiệu chuẩn với **Human Golden Set**.
  - *Sai:* A sai về tốc độ; C và D đều khẳng định sai thực tế.
- **Câu 21 — C (Ch.4, K1, 1đ):**
  - *Đúng (là phát biểu KHÔNG ĐÚNG đề hỏi):* Một mô hình ML đạt F1 cao ở tầng Model Testing vẫn có thể thất bại nặng khi tích hợp hệ thống do **Training-Serving Skew**, lỗi API/timeout, xung đột business rules, độ trễ hoặc lỗi bảo mật/guardrails.
  - *Sai:* A, B, D đều là những nguyên tắc hoàn toàn đúng theo ISTQB CT-AI v2.0.
- **Câu 22 — B (Ch.5, K1, 1đ):**
  - *Đúng:* Dữ liệu cũ 5 năm không phản ánh bối cảnh hành vi hiện tại vi phạm trực tiếp **Timeliness (Tính kịp thời)**.
  - *Sai:* A nói về đồng nhất định dạng; C nói về đúng cú pháp; D là ràng buộc khóa duy nhất.
- **Câu 23 — A (Ch.5, K2, 1đ):**
  - *Đúng:* Dùng biến đại diện (*proxy*) `chi tiêu thẻ tín dụng` để đo `sức khỏe tài chính` tạo ra sai lệch hệ thống trong phép đo $\Rightarrow$ **Measurement Bias**.
  - *Sai:* B do người gán nhãn; C là rò rỉ dữ liệu thời gian; D là rò rỉ bản ghi trùng lặp.
- **Câu 24 — A (Ch.5, K2, 1đ):**
  - *Đúng:* Chủ động loại bỏ dữ liệu trái với niềm tin có sẵn để củng cố giả thuyết cá nhân là định nghĩa chuẩn của **Confirmation Bias**.
  - *Sai:* B do công cụ/biến đo; C là nhiễm bẩn tập benchmark; D là dịch chuyển phân phối đầu vào ngoài vận hành.
- **Câu 25 — B (Ch.5, K2, 1đ):**
  - *Đúng:* **Golden Dataset / Honeypot Injection** giúp kiểm toán khách quan, liên tục và tự động độ chính xác của từng annotator.
  - *Sai:* A chỉ đo tiến độ, không đo chất lượng; C gây thiên kiến đám đông (*groupthink*) và mất tính độc lập; D phá hỏng dữ liệu.
- **Câu 26 — B (Ch.5, K2, 1đ):**
  - *Đúng:* Dữ liệu chuỗi thời gian bắt buộc dùng **Time-based Split** (quá khứ $\rightarrow$ tương lai) để phản ánh đúng điều kiện dự báo thực tế và tránh **Temporal Leakage**.
  - *Sai:* A, C, D đều cho phép thông tin tương lai rò rỉ vào tập huấn luyện dự đoán quá khứ.
- **Câu 27 — A (Ch.5, K3, 2đ):**
  - *Đúng:* Xác định chuẩn xác cả 3 lỗi tầng dữ liệu và biện pháp khắc phục tương ứng: (1) Deduplicate **trước khi chia** tránh *Duplicate Leakage*; (2) Quét NER/Regex văn bản tự do + tổng quát hóa/k-anonymity cho *quasi-identifiers* ngăn lộ PII & tái định danh; (3) Fairness Audit + chuẩn hóa lại tiêu chí gắn nhãn xử lý *Historical Bias*.
  - *Sai:* B bỏ qua cả 3 lỗi nghiêm trọng; C deduplicate sau train là vô tác dụng, chữ thường không ẩn danh được SĐT, và xóa khách tỉnh lẻ làm trầm trọng thêm Selection Bias; D nhầm hoàn toàn với Concept Drift.
- **Câu 28 — B (Ch.6, K1, 1đ):**
  - *Đúng:* **Model Card** chuẩn hóa minh bạch mục đích sử dụng, phạm vi cấm dùng, hiệu năng theo lát cắt, giới hạn và rủi ro của mô hình.
  - *Sai:* A, C, D sai hoàn toàn mục đích của Model Card.
- **Câu 29 — B (Ch.6, K2, 1đ):**
  - *Đúng:* LIME dùng lấy mẫu nhiễu cục bộ dựng mô hình tuyến tính xấp xỉ (Local, có thể dao động nhẹ); SHAP dùng Shapley Values nhất quán toán học hỗ trợ cả Local lẫn Global.
  - *Sai:* A sai vì cả hai đều có bản *model-agnostic*; C ngược (SHAP tổng quát thường nặng tính toán hơn LIME); D sai vì SHAP rất mạnh để phát hiện Shortcut Learning/Leakage.
- **Câu 30 — B (Ch.6, K2, 1đ):**
  - *Đúng:* Bộ 1 mô phỏng nhiễu tự nhiên thực tế (*Perturbation / Robustness Testing*); Bộ 2 cố tình chèn nhiễu tinh vi theo gradient để đánh lừa mô hình (*Adversarial Testing*).
  - *Sai:* A đảo ngược hai khái niệm; C là chiến lược triển khai ở Chương 7; D không khớp bản chất kiểm thử ML.
- **Câu 31 — B (Ch.6, K2, 1đ):**
  - *Đúng:* Khi gặp dữ liệu ngoài phân phối (*OOD*), mô hình cần nhận diện bất định tốt và chuyển sang **Abstain / Fallback** thay vì đoán bừa với độ tự tin ảo (`97%`).
  - *Sai:* A và C chấp nhận lỗi đoán bừa nguy hiểm; D làm hỏng tính năng sản phẩm.
- **Câu 32 — B (Ch.6, K2, 1đ):**
  - *Đúng:* Chọn siêu tham số trực tiếp bằng Test Set lặp đi lặp lại 150 lần gây **Overfitting lên chính Test Set**, khiến con số `0.96` không còn đáng tin cậy.
  - *Sai:* A vi phạm nguyên tắc cơ bản của ML evaluation; C và D sai bản chất.
- **Câu 33 — B (Ch.6, K3, 2đ):**
  - *Đúng:* Đọc đúng cả 4 chỉ số MR: MR2 (`25%`) báo động lỗi mù phủ định, MR4 (`18%`) báo động phân tâm ngữ cảnh, MR1 (`12%`) báo động thiếu ổn định diễn đạt; và quan trọng nhất theo nguyên tắc Metamorphic Testing: **MR3 đạt 0% fail KHÔNG chứng minh mô hình hoàn toàn hết bias** (vẫn có thể lệch theo vùng miền, độ tuổi, proxy features...).
  - *Sai:* A dính bẫy kinh điển *"Pass MR = 100% không có lỗi"*; C quá chủ quan (25% lỗi đảo cực cảm xúc là không thể chấp nhận); D sai vì Metamorphic Testing cực kỳ hữu hiệu cho LLM.
- **Câu 34 — B (Ch.7, K2, 1đ):**
  - *Đúng:* Trong MLS Integration, các quy tắc pháp lý/tuân thủ cứng (*Compliance/Business Rules*) luôn có độ ưu tiên cao hơn và phải **ghi đè (*override*)** điểm xác suất của mô hình ML.
  - *Sai:* A vi phạm pháp luật; C gây lỗi kỹ thuật không xử lý ngoại lệ; D vô nghĩa về pháp lý.
- **Câu 35 — B (Ch.7, K2, 1đ):**
  - *Đúng:* Nhiều nghiên cứu và thực tế MLOps chứng minh fine-tuning ngay cả trên dữ liệu lành mạnh vẫn có thể làm suy yếu lớp rào chắn an toàn (**Safety Alignment Erosion**), nên bắt buộc phải chạy hồi quy *Red-Teaming / Safety Suite*.
  - *Sai:* A sai vì fine-tuning cập nhật trọng số; C sai thực tế; D chủ quan nguy hiểm.
- **Câu 36 — B (Ch.7, K2, 1đ):**
  - *Đúng:* Cắt đoạn quá nhỏ không có *overlap* làm tách rời câu ngoại lệ khỏi câu quy định chính là lỗi kinh điển của bước **Document Chunking** trong RAG Pipeline.
  - *Sai:* A, C, D không phải nguyên nhân gốc của việc đứt đoạn văn bản.
- **Câu 37 — B (Ch.7, K2, 1đ):**
  - *Đúng (là hành động SAI LẦM NGUY HIỂM NHẤT đề hỏi):* Khi gặp **Upstream / Schema Drift** (dữ liệu hỏng do đổi tên trường JSON), **tuyệt đối KHÔNG tự động retrain** trên dữ liệu lỗi 60% NULL — làm vậy sẽ phá hỏng luôn trọng số mô hình!
  - *Sai:* A, C, D đều là những phản ứng kỹ thuật đúng đắn và cần thiết.
- **Câu 38 — A (Ch.7, K2, 1đ):**
  - *Đúng:* **Blue-Green** nổi bật ở không downtime + rollback gần như tức thì, nhưng tốn 2 cụm hạ tầng song song và chuyển 100% lưu lượng một lần (*blast radius* lớn nếu có lỗi ẩn).
  - *Sai:* B mô tả một phần Shadow Testing; C sai hoàn toàn; D mô tả A/B Testing.
- **Câu 39 — B (Ch.7, K2, 1đ):**
  - *Đúng:* Canary Release chỉ phát huy tác dụng giảm thiểu rủi ro khi đi kèm **giám sát thời gian thực** và **Auto-Rollback / Kill-Switch** tự động quay về bản cũ khi vượt ngưỡng lỗi/latency/KPI.
  - *Sai:* A, C, D làm mất hoàn toàn ý nghĩa bảo vệ của Canary Release.
- **Câu 40 — B (Ch.7, K3, 2đ):**
  - *Đúng:*
    - **Tuần 3:** `PSI = 0.05` (rất ổn định) và `NULL = 0.2%` (bình thường), nhưng `Recall` rơi tự do từ `85% -> 62%` (`-23` điểm phần trăm so với Tuần 2, `-24` điểm phần trăm so với Tuần 1) $\Rightarrow$ đặc trưng chuẩn xác của **Concept Drift** ($P(X)$ không đổi nhưng quy luật gian lận $P(Y \mid X)$ đã đổi $\Rightarrow$ cần dữ liệu gán nhãn mới để retrain).
    - **Tuần 4:** Trùng khớp thời điểm ra mắt app mobile v5.2, `NULL` của `device_id` vọt lên `45%` và `PSI` vọt lên `0.85` $\Rightarrow$ **Upstream / Schema Drift** do lỗi telemetry $\Rightarrow$ **tuyệt đối KHÔNG retrain** trên dữ liệu hỏng mà phải fallback, sửa lỗi SDK mobile và siết Data Contract!
  - *Sai:* A chẩn đoán ngược hoàn toàn hai tuần và đề xuất retrain trên dữ liệu hỏng; C chẩn đoán sai Overfitting và nâng Threshold lên `0.95` sẽ làm Recall tụt thảm hại hơn nữa; D bỏ qua Concept Drift nghiêm trọng ở Tuần 3 và xóa tùy tiện đặc trưng quan trọng ở Tuần 4.

---

### Bảng Tự Chấm Điểm (Mock Exam 02)

| Hạng mục | Số câu đúng của bạn | Điểm tối đa | Điểm của bạn |
| :--- | :---: | :---: | :---: |
| 36 câu × 1 điểm (`Câu 1–16, 18–26, 28–32, 34–39`) | ___ / 36 | 36 | ___ |
| 4 câu K3 × 2 điểm (`Câu 17, 27, 33, 40`) | ___ / 4 | 8 | ___ |
| **TỔNG ĐIỂM** | **___ / 40** | **44** | **___ / 44** |

- **$\ge$ 36 / 44 (`82%+`):** Tuyệt vời! Kiến thức ISTQB CT-AI v2.0 của bạn đã cực kỳ vững chắc — tự tin đăng ký thi thật!
- **29 – 35 / 44 (`66% – 80%`):** Đạt ngưỡng đỗ! Hãy rà soát lại lý do sai của từng câu để nâng độ an toàn lên `> 80%` trước khi vào phòng thi.
- **< 29 / 44 (`< 65%`):** Chưa đạt! Hãy ôn lại [Cheatsheet CT-AI v2.0](./cheatsheet-ct-ai-v2.md) và chương yếu nhất trước khi luyện lại.

</details>

---

> **Hoàn thành Mock Exam 02!** [Quay lại Trung tâm Ôn thi](./README.md) | [Xem lại Cheatsheet CT-AI v2.0](./cheatsheet-ct-ai-v2.md) | [Về Mục lục Khóa học](../README.md)
