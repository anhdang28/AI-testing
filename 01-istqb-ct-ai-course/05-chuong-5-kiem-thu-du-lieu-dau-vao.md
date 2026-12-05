# Chương 5: Kiểm thử Dữ liệu Đầu vào cho Hệ thống Machine Learning (Input Data Testing for ML Systems)

> **Điều hướng:** [Về Mục lục Khóa học](./README.md) | **Chương hiện tại:** Chương 5 | [Chương tiếp theo: Chương 6 — Kiểm thử Mô hình ML](./06-chuong-6-kiem-thu-mo-hinh-ml.md)

---

## Mục tiêu Học tập (Learning Objectives — CT-AI v2.0)

Sau khi hoàn thành Chương 5, bạn sẽ có khả năng:
- **K2 (Hiểu):** Giải thích lý do **Input Data (Dữ liệu đầu vào)** được coi là một **mức độ kiểm thử chuyên biệt (dedicated test level)** trong Hệ thống Machine Learning (MLS) và phân tích các rủi ro liên quan đến dữ liệu.
- **K2 (Hiểu):** Phân biệt các **thuộc tính chất lượng dữ liệu (Data Quality Attributes)** cốt lõi: *Accuracy, Completeness, Consistency, Timeliness, Representativeness, Balance*.
- **K2 (Hiểu):** Nhận diện và phân loại các dạng **Data Bias (Thiên kiến dữ liệu)**: *Selection, Sampling, Measurement, Label/Annotation, Historical/Societal, Confirmation Bias*.
- **K3 (Áp dụng):** Đánh giá chất lượng gán nhãn (*Label Correctness*, *Inter-Annotator Agreement*), phát hiện **Data Leakage / Contamination** giữa tập Train/Validation/Test và thiết kế kiểm thử cho **Data Pipeline (ETL, Schema Validation, PII Anonymization)**.

---

## 5.1. Tại sao Dữ liệu là một Test Level chuyên biệt trong ML?

Trong phần mềm truyền thống (*Conventional Software*), logic nghiệp vụ nằm trong mã nguồn do lập trình viên viết tường minh (`if-else`, vòng lặp, công thức). Dữ liệu chủ yếu đóng vai trò là đầu vào để thực thi mã nguồn đó (*test input*).

Ngược lại, trong **Machine Learning System (MLS)**, logic quyết định (*decision boundary*) không được lập trình thủ công mà được **học trực tiếp từ dữ liệu huấn luyện (Training Data)**. Nói cách khác:

> **Trong ML, Dữ liệu chính là một phần của "Mã nguồn" (Data is Code).**

Vì vậy, nguyên tắc kinh điển **"Garbage In, Garbage Out" (Rác vào, Rác ra)** mang mức độ nghiêm trọng gấp nhiều lần: một bộ dữ liệu sai lệch hoặc nhiễm bẩn sẽ tạo ra một mô hình học sai quy luật dù thuật toán và kiến trúc mạng nơ-ron tối ưu đến đâu.

> [!IMPORTANT]
> Theo **ISTQB CT-AI Syllabus v2.0**, kiểm thử dữ liệu đầu vào (**Input Data Testing**) là một **Test Level độc lập** diễn ra **trước** khi huấn luyện mô hình (Model Training) và liên tục được tái thực thi trên dữ liệu mới trong giai đoạn vận hành (*Inference / Continuous Training*). Phát hiện lỗi ở tầng dữ liệu giúp giảm chi phí sửa lỗi gấp hàng chục lần so với việc phát hiện sau khi đã huấn luyện và triển khai mô hình lên Production.

### Luồng Kiểm thử Dữ liệu Đầu vào (Input Data Testing Pipeline)

```mermaid
flowchart LR
    A["Raw Data Sources (Logs, DB, Third-Party)"] --> B["Ingestion & Schema Validation"]
    B --> C["PII Detection & Anonymization"]
    C --> D["ETL Cleaning & Transformation Checks"]
    D --> E["Label Quality & IAA Audit"]
    E --> F["Bias, Balance & Representativeness Check"]
    F --> G["Stratified Split & Leakage Prevention"]
    G --> H["Train Set (70%)"]
    G --> I["Validation Set (15%)"]
    G --> J["Test Set (15%)"]
```

### Các nhóm Rủi ro Liên quan đến Dữ liệu (Data-Related Risks)

| Nhóm rủi ro | Mô tả kỹ thuật | Ví dụ thực tế tại **MiniShop** / **Wallet ABC** | Hậu quả nếu không kiểm thử |
| :--- | :--- | :--- | :--- |
| **Thiếu dữ liệu đại diện (Unrepresentative Data)** | Dữ liệu huấn luyện không phản ánh đúng phân phối của môi trường vận hành thực tế (*Operational Domain*). | Hệ thống gợi ý sản phẩm **MiniShop** chỉ train trên hành vi khách hàng tại thành phố lớn, bỏ qua khách hàng khu vực tỉnh. | Độ chính xác tụt dốc nghiêm trọng khi mở rộng thị trường sang các tỉnh thành khác. |
| **Chất lượng nhãn kém (Poor Label Quality)** | Nhãn (*ground truth*) bị gán sai, thiếu nhất quán giữa các chuyên gia gán nhãn hoặc chứa nhiễu (*label noise*). | Đội vận hành gắn nhãn nhầm nhiều bình luận mỉa mai (*"Giao hàng nhanh như rùa"*) thành `Positive` thay vì `Negative`. | Mô hình phân tích cảm xúc đánh giá sai trải nghiệm khách hàng, không kích hoạt cảnh báo CSKH. |
| **Thiên kiến dữ liệu (Data Bias)** | Dữ liệu chứa sự lệch lạc lịch sử hoặc thiên lệch chọn mẫu đối với các nhóm nhân khẩu học nhạy cảm. | Hệ thống chấm điểm hạn mức trả sau của **Wallet ABC** học từ lịch sử phê duyệt thiên vị theo giới tính hoặc khu vực bưu chính. | Gây bất công xã hội, vi phạm đạo đức AI và đối mặt rủi ro pháp lý (ví dụ: EU AI Act). |
| **Rò rỉ dữ liệu (Data Leakage)** | Thông tin từ tập Test hoặc thông tin từ tương lai vô tình lọt vào tập Training trong quá trình chuẩn bị dữ liệu. | Chuẩn hóa (*scaling*) trên toàn bộ dataset trước khi chia Train/Test, hoặc đưa cột `refund_processed_date` vào bài toán dự đoán đơn hàng có bị hủy hay không. | Mô hình đạt `F1 = 0.99` ảo trên môi trường kiểm thử nhưng thất bại hoàn toàn ngoài thực tế. |
| **Vi phạm quyền riêng tư & bảo mật (Privacy & Poisoning)** | Dữ liệu huấn luyện chứa thông tin định danh cá nhân (**PII**) chưa ẩn danh, hoặc bị kẻ xấu chèn dữ liệu độc hại (**Data Poisoning**). | **MiniShop SupportBot** được fine-tune bằng lịch sử chat có chứa số điện thoại, số CCCD thật của khách hàng. | Mô hình có nguy cơ làm lộ thông tin cá nhân (*Memorization / PII Leakage*) khi người dùng khác đặt câu hỏi. |

---

## 5.2. Các Thuộc tính Chất lượng Dữ liệu (Data Quality Attributes)

Để kiểm thử dữ liệu một cách có hệ thống thay vì kiểm tra cảm tính, QA Engineer đánh giá tập dữ liệu dựa trên **6 thuộc tính chất lượng cốt lõi** (gắn kết với chuẩn **ISO/IEC 25012** và **ISTQB CT-AI v2.0**):

| Thuộc tính (Attribute) | Định nghĩa | Câu hỏi kiểm thử trọng tâm cho QA | Ví dụ lỗi điển hình (**MiniShop** / **Wallet ABC**) |
| :--- | :--- | :--- | :--- |
| **Accuracy (Độ chính xác)** | Dữ liệu phản ánh đúng thực tế khách quan (*syntactic & semantic accuracy*), không sai chính tả, không sai đơn vị đo, nhãn đúng với thực tế. | Giá trị các trường và nhãn có khớp với sự thật (*Ground Truth*) không? Có giá trị bất hợp lý (*outliers*) như `age = -5` hay `price = 0` không? | Cột `order_amount` lưu lẫn lộn đơn vị `VND` (`500000`) và `USD` (`20`) mà không có cột `currency`. |
| **Completeness (Tính đầy đủ)** | Mức độ đầy đủ của bản ghi và thuộc tính; tỷ lệ giá trị thiếu (`NULL`, `NaN`, chuỗi rỗng `""`) nằm trong ngưỡng cho phép và tất cả các trường hợp nghiệp vụ cần thiết đều có mặt. | Tỷ lệ `missing values` của từng feature là bao nhiêu? Các danh mục sản phẩm hiếm có bị thiếu hoàn toàn không? | 35% giao dịch **Wallet ABC** bị `NULL` ở trường `device_fingerprint` do lỗi SDK trên phiên bản iOS cũ. |
| **Consistency (Tính nhất quán)** | Dữ liệu đồng nhất về định dạng, kiểu dữ liệu, đơn vị, quy ước mã hóa và không mâu thuẫn giữa các bảng hoặc giữa các lần thu thập. | Ngày tháng có thống nhất chuẩn ISO-8601 (`YYYY-MM-DD`) không? Cùng một khách hàng có xuất hiện với 2 mã phân hạng trái ngược nhau không? | Cùng một thành phố được ghi thành `"HCM"`, `"TP.HCM"`, `"Ho Chi Minh"`, `"SG"` khiến mô hình xem là 4 giá trị khác nhau. |
| **Timeliness (Tính kịp thời / Cập nhật)** | Dữ liệu phản ánh đúng trạng thái hiện tại ở thời điểm sử dụng, không bị lỗi thời (*stale data*). | Tập dữ liệu được thu thập cách đây bao lâu? Hành vi người dùng hoặc quy định nghiệp vụ đã thay đổi kể từ lúc đó chưa? | Dùng tập dữ liệu mua sắm năm 2019 (trước khi có hình thức livestream bán hàng) để dự đoán xu hướng mua sắm năm nay trên **MiniShop**. |
| **Representativeness (Tính đại diện)** | Phân phối thống kê của tập dữ liệu huấn luyện khớp với phân phối của quần thể thực tế (*Target Operational Population*) mà mô hình sẽ phục vụ. | Mọi phân khúc người dùng, thiết bị, vùng địa lý và kịch bản biên (*edge cases*) ngoài Production có xuất hiện tương xứng trong tập dữ liệu không? | Bộ ảnh nhận diện sản phẩm lỗi chỉ chụp dưới ánh sáng phòng lab chuẩn, thiếu ảnh chụp thiếu sáng hoặc rung mờ từ camera điện thoại thực tế của shipper. |
| **Balance (Tính cân bằng)** | Tỷ lệ phân bổ giữa các lớp (*classes*) hoặc các nhóm thuộc tính nhạy cảm không bị chênh lệch cực đoan gây ra mô hình thiên lệch theo lớp đa số (*majority class*). | Tỷ lệ lớp `Positive / Negative` có quá lệch (ví dụ: 99.8% vs 0.2%) không? Nếu mất cân bằng tự nhiên, đã áp dụng chiến lược xử lý (*stratified sampling, class weights, SMOTE*) chưa? | Tập dữ liệu phát hiện gian lận **Wallet ABC** có 99.9% giao dịch hợp lệ và 0.1% gian lận; nếu không xử lý, mô hình đoán mọi giao dịch là hợp lệ vẫn đạt Accuracy 99.9% nhưng vô dụng! |

> [!TIP]
> **Mẹo phân biệt Representativeness vs Balance khi đi thi:**
> - **Representativeness** hỏi: *"Dữ liệu có giống thế giới thực không?"* (Ví dụ: ngoài đời có 50% nam và 50% nữ, dữ liệu chỉ có 90% nam là thiếu *Representativeness*).
> - **Balance** hỏi: *"Các lớp cần phân loại có đủ số lượng mẫu để mô hình học được cả lớp thiểu số không?"* (Ví dụ: ngoài đời gian lận chỉ chiếm 0.1% — tập dữ liệu 0.1% gian lận là **Representative**, nhưng bị **Imbalanced** nên mô hình rất khó học quy luật gian lận nếu không điều chỉnh kỹ thuật huấn luyện).

---

## 5.3. Phân loại Thiên kiến Dữ liệu (Data Bias Taxonomy)

**Bias (Thiên kiến)** trong dữ liệu là sai lệch mang tính hệ thống (*systematic error*) khiến kết quả dự đoán của mô hình ưu ái hoặc gây bất lợi một cách không công bằng cho một nhóm đối tượng, hoặc làm sai lệch nhận thức của mô hình về thực tế.

| Loại Thiên kiến (Bias Type) | Bản chất kỹ thuật | Ví dụ minh họa cụ thể | Biện pháp kiểm thử & giảm thiểu cho QA |
| :--- | :--- | :--- | :--- |
| **Selection Bias (Thiên kiến lựa chọn)** | Cách thức chọn nguồn hoặc đối tượng đưa vào tập dữ liệu tự nó đã loại trừ một nhóm quần thể quan trọng, không còn tính ngẫu nhiên đại diện. | **MiniShop** khảo sát mức độ hài lòng chỉ qua thông báo Push Notification trên app; những khách hàng đã gỡ app vì quá thất vọng không bao giờ lọt vào mẫu khảo sát. | Kiểm tra nguồn thu thập dữ liệu (*Data Provenance*), so sánh hồ sơ nhân khẩu học của tập mẫu với tổng thể người dùng thực tế. |
| **Sampling Bias (Thiên kiến lấy mẫu)** | Quá trình trích mẫu từ tổng thể bị lệch do tỷ lệ lấy mẫu không đồng đều theo thời gian, địa lý hoặc phân khúc (*non-random / convenience sampling*). | Thu thập dữ liệu lưu lượng truy cập **MiniShop** chỉ trong tuần lễ Flash Sale 11/11 để huấn luyện mô hình dự đoán nhu cầu tồn kho quanh năm. | Áp dụng **Stratified Sampling (Lấy mẫu phân tầng)** theo thời gian, khu vực và phân khúc; kiểm tra phân phối bằng biểu đồ histogram / kiểm định thống kê (KS-test, Chi-square). |
| **Measurement Bias (Thiên kiến đo lường)** | Sai lệch phát sinh từ công cụ đo, cảm biến, cách định nghĩa biến đại diện (*proxy variable*) hoặc giao diện thu thập dữ liệu không đồng đều giữa các nhóm. | Ứng dụng **Wallet ABC** đo "độ tin cậy tài chính" bằng biến đại diện `số lần mua sắm bằng thẻ tín dụng` — điều này bất lợi cho người có thu nhập ổn định nhưng chỉ quen dùng chuyển khoản ngân hàng. | Kiểm tra tính tương đương giữa **Proxy Feature** và mục tiêu nghiệp vụ thực; rà soát sự khác biệt giữa các phiên bản cảm biến/OS (*iOS vs Android*). |
| **Label / Annotation Bias (Thiên kiến gán nhãn)** | Người gán nhãn (*annotators*) đưa định kiến chủ quan, hiểu sai hướng dẫn (*annotation guidelines*) hoặc mỏi mệt dẫn đến gán nhãn lệch hệ thống. | Nhóm gán nhãn bình luận độc hại (*toxic comments*) đánh dấu khắt khe hơn với tiếng lóng vùng miền mà họ không quen thuộc. | Xây dựng **Annotation Guideline** chặt chẽ kèm ví dụ biên; dùng nhiều người gán nhãn độc lập và đo **Inter-Annotator Agreement (IAA)**. |
| **Historical / Societal Bias (Thiên kiến lịch sử / xã hội)** | Dữ liệu phản ánh chính xác quá khứ nhưng bản thân quá khứ đó đã tồn tại định kiến xã hội, phân biệt đối xử hoặc cơ cấu không công bằng. | Dữ liệu tuyển dụng kỹ sư phần mềm trong 15 năm qua có 85% ứng viên được nhận là nam; mô hình sàng lọc CV học theo và tự động hạ điểm các CV chứa từ khóa liên quan đến câu lạc bộ nữ sinh. | Thực hiện **Fairness Audit** theo các thuộc tính được bảo vệ (*Protected Attributes*: giới tính, độ tuổi, vùng miền); loại bỏ cả biến nhạy cảm lẫn biến đại diện (*proxy features* như mã bưu chính). |
| **Confirmation Bias (Thiên kiến xác nhận)** | Con người (Data Scientist, Business Analyst, Annotator) có xu hướng thu thập, lọc bỏ hoặc diễn giải dữ liệu theo hướng củng cố giả thuyết sẵn có của mình và bỏ qua dữ liệu phản bác. | Nhóm phát triển tin rằng khách hàng lớn tuổi ít mua hàng công nghệ trên **MiniShop**, nên loại bỏ các đơn hàng mua laptop của nhóm tuổi 60+ vì cho rằng đó là "nhiễu / outlier". | Thiết lập quy trình **Peer Review** độc lập cho luật lọc dữ liệu (*data filtering rules*); kiểm thử giả thuyết bằng dữ liệu định lượng thay vì cảm tính. |

> [!WARNING]
> **Cạm bẫy "Xóa cột giới tính là hết Bias" (Fairness through Unawareness):**
> Rất nhiều đội dự án nghĩ rằng chỉ cần xóa cột `gender` hoặc `ethnicity` khỏi tập dữ liệu là mô hình sẽ công bằng. Đây là **quan niệm sai lầm**! Mô hình ML đủ thông minh để học lại thuộc tính nhạy cảm đó thông qua các **Proxy Variables (Biến đại diện)** như mã bưu chính (*zip code*), tên trường học, danh mục sản phẩm đã mua, hay giờ truy cập. QA cần kiểm thử **Group Fairness Metrics** (*Demographic Parity, Equal Opportunity*) trên đầu ra của mô hình ngay cả khi biến nhạy cảm không có mặt trong input!

---

## 5.4. Kiểm thử Chất lượng Nhãn & Inter-Annotator Agreement (IAA)

Trong học có giám sát (*Supervised Learning*), nhãn (*Label / Ground Truth*) là "thước đo chân lý" mà mô hình cố gắng bắt chước. Nếu 10% nhãn trong tập Test bị sai, thì ngay cả một mô hình hoàn hảo 100% cũng chỉ đạt tối đa 90% độ chính xác — và tệ hơn, bạn không thể phân biệt được mô hình sai hay tập Test sai!

### Các kỹ thuật Kiểm thử Chất lượng Gán nhãn

1. **Golden Dataset / Honeypot Injection (Chèn mẫu vàng):**
   - QA tạo sẵn một tập **Golden Set** (ví dụ: 5–10% tổng số mẫu) đã được chuyên gia đầu ngành (*Subject Matter Expert — SME*) xác nhận nhãn 100%.
   - Trộn ẩn các mẫu này vào luồng công việc của đội ngũ gán nhãn. Nếu một annotator có độ chính xác trên Golden Set thấp hơn ngưỡng (ví dụ `< 95%`), toàn bộ lô dữ liệu của người đó phải được kiểm tra lại.
2. **Đo lường Inter-Annotator Agreement (IAA — Độ đồng thuận giữa những người gán nhãn):**
   - Giao cùng một tập con dữ liệu (ví dụ: 500 mẫu) cho ít nhất 2–3 annotators gán nhãn **độc lập** (không nhìn thấy kết quả của nhau).
   - Tính hệ số đồng thuận thống kê thay vì chỉ tính tỷ lệ trùng khớp thô (*raw percentage agreement*), bởi vì trùng khớp thô không loại trừ khả năng hai người đoán ngẫu nhiên mà trùng nhau.

#### Các chỉ số IAA phổ biến

| Chỉ số IAA | Phạm vi áp dụng | Cách diễn giải nhanh |
| :--- | :--- | :--- |
| **Cohen's Kappa ($\kappa$)** | Đúng **2 người gán nhãn**, dữ liệu phân loại (*categorical*). | `< 0.20`: Kém; `0.41–0.60`: Trung bình; `0.61–0.80`: Tốt (*Substantial*); `> 0.80`: Rất cao (*Almost perfect*). |
| **Fleiss' Kappa** | **Từ 3 người gán nhãn trở lên**, dữ liệu phân loại. | Tương tự thang diễn giải Cohen's Kappa; dùng khi mỗi mẫu được gán bởi một nhóm annotator khác nhau. |
| **Krippendorff's Alpha ($\alpha$)** | Bất kỳ số lượng người gán nhãn nào, chịu được dữ liệu thiếu (*missing labels*), hỗ trợ cả dữ liệu thứ bậc (*ordinal*) và liên tục. | Chuẩn vàng trong NLP/LLM evaluation: thường yêu cầu $\alpha \ge 0.80$ cho dữ liệu sản phẩm chính thức. |

> [!NOTE]
> **Ví dụ tính Cohen's Kappa ($\kappa$):**
> Giả sử 2 annotator độc lập cùng gán nhãn `Spam / Not Spam` cho 100 bình luận trên **MiniShop**:
> - Tỷ lệ đồng thuận quan sát được ($P_o$) = 0.85 (trùng nhau 85/100 câu).
> - Xác suất trùng ngẫu nhiên ($P_e$) = 0.50.
> - Công thức: $\kappa = \frac{P_o - P_e}{1 - P_e} = \frac{0.85 - 0.50}{1 - 0.50} = \frac{0.35}{0.50} = 0.70$ (Mức đồng thuận tốt — *Substantial*).
> - Nếu $\kappa$ thấp (ví dụ `0.40`), lỗi thường không nằm ở annotator lười biếng mà nằm ở **Annotation Guideline mơ hồ** (ví dụ: không quy định rõ bình luận chứa link Shopee/đối thủ có tính là Spam hay không).

3. **Kiểm thử nhãn bằng Confident Learning / Error Audit:**
   - Sau khi huấn luyện mô hình baseline, lọc ra các mẫu mà mô hình dự đoán **sai với độ tự tin cực cao** (ví dụ: nhãn ghi `Not Fraud` nhưng mô hình dự đoán `Fraud` với xác suất `0.98`). Rất thường xuyên, đây chính là những mẫu bị gán nhãn sai trong tập dữ liệu gốc!

---

## 5.5. Data Leakage & Contamination giữa Train / Validation / Test

**Data Leakage (Rò rỉ dữ liệu)** xảy ra khi thông tin từ bên ngoài tập huấn luyện (tập Validation, tập Test, hoặc thông tin chỉ tồn tại sau thời điểm dự đoán ở tương lai) vô tình lọt vào quá trình huấn luyện mô hình.

**Data Contamination (Nhiễm bẩn tập đánh giá)** là thuật ngữ đặc biệt phổ biến với **Foundation Models / LLMs**, xảy ra khi các mẫu trong bộ benchmark kiểm thử (*Test Set*) đã vô tình xuất hiện trong kho dữ liệu huấn luyện khổng lồ (*pretraining corpus*) của mô hình, khiến mô hình chỉ "học thuộc lòng" (*memorize*) đáp án thay vì thực sự suy luận (*generalize*).

```mermaid
flowchart TD
    A["Full Dataset (100,000 rows)"] --> B{"Split FIRST or Preprocess FIRST?"}
    B -->|"SAI: Scale / Impute / SMOTE trước khi chia"| C["DATA LEAKAGE! Thống kê của Test Set rò rỉ vào Train Set"]
    B -->|"ĐÚNG: Chia Train / Val / Test TRƯỚC"| D["Fit Scaler & Imputer CHỈ trên Train Set"]
    D --> E["Transform Train Set"]
    D --> F["Transform Val Set bằng tham số của Train"]
    D --> G["Transform Test Set bằng tham số của Train"]
    C --> H["Kết quả Test cao ảo (False Confidence) -> Sụp đổ trên Production"]
    G --> I["Đánh giá khách quan khả năng Generalization"]
```

### 5 Dạng Data Leakage phổ biến QA phải săn tìm

1. **Preprocessing Leakage (Rò rỉ từ tiền xử lý):** Tính giá trị trung bình (`mean`), độ lệch chuẩn (`std`), mã hóa TF-IDF, hoặc thực hiện `SMOTE` (tạo mẫu tổng hợp cho lớp thiểu số) trên **toàn bộ dataset** trước khi chia Train/Val/Test.
   - *Quy tắc vàng:* Luôn **Split trước**, sau đó chỉ `fit()` bộ tiền xử lý trên **Train Set**, và dùng tham số đã học đó để `transform()` tập Validation và Test.
2. **Target Leakage (Rò rỉ mục tiêu / Thông tin tương lai):** Đưa vào mô hình một đặc trưng (*feature*) chỉ có được **sau khi** sự kiện mục tiêu đã xảy ra.
   - *Ví dụ tại **MiniShop**:* Bài toán dự đoán *"Đơn hàng vừa đặt có khả năng bị khách hoàn trả không?"*. Nếu tập huấn luyện có cột `return_shipping_fee` hoặc `cs_refund_ticket_id`, mô hình sẽ đạt độ chính xác 99.9% vì chỉ đơn đã hoàn trả mới có giá trị ở các cột này — nhưng lúc khách mới bấm "Đặt hàng" trên Production, các cột này hoàn toàn chưa tồn tại!
3. **Group / Entity Leakage (Rò rỉ theo thực thể trùng lặp):** Các bản ghi có liên quan chặt chẽ với nhau (cùng một người dùng, cùng một bệnh nhân, cùng một mã sản phẩm được chụp nhiều góc độ) bị chia ngẫu nhiên nằm rải rác ở cả Train và Test.
   - *Giải pháp kiểm thử:* Sử dụng **Group Split** (ví dụ: `GroupKFold` theo `user_id` hoặc `patient_id`) để đảm bảo 100% dữ liệu của một thực thể chỉ nằm ở **duy nhất một tập**.
4. **Temporal Leakage (Rò rỉ thời gian trong Time-Series):** Trộn ngẫu nhiên (*random shuffle*) dữ liệu chuỗi thời gian khiến mô hình dùng dữ liệu tháng 12 để dự đoán doanh số tháng 10.
   - *Giải pháp kiểm thử:* Bắt buộc dùng **Time-based Split** (Train: T1–T8, Val: T9–T10, Test: T11–T12).
5. **Duplicate Leakage (Rò rỉ do bản ghi trùng lặp hoặc gần trùng lặp — Near-Duplicates):** Một hình ảnh hoặc câu hỏi bị nhân bản nhiều lần trong tập gốc trước khi chia ngẫu nhiên, dẫn đến bản sao của câu hỏi trong Test Set nằm ngay trong Train Set.
   - *Giải pháp kiểm thử:* Chạy kiểm tra **Exact Deduplication** (hash MD5/SHA256) và **Near-Deduplication** (MinHash / Cosine Similarity trên embedding) **trước khi chia tập**.

---

## 5.6. Kiểm thử Data Pipeline: ETL, Schema Validation & PII Anonymization

Dữ liệu hiếm khi nằm yên trong một file CSV duy nhất; nó chảy qua các hệ thống **Data Pipeline / ETL (Extract – Transform – Load)** phức tạp. Một lỗi nhỏ trong script ETL có thể phá hỏng âm thầm toàn bộ mô hình mà không hề văng lỗi (*silent failure*).

### Các hạng mục QA cần kiểm thử trên Data Pipeline

| Hạng mục kiểm thử | Mục tiêu kiểm chứng | Kịch bản test mẫu cho **MiniShop** / **Wallet ABC** |
| :--- | :--- | :--- |
| **Schema Validation (Kiểm thử lược đồ)** | Đảm bảo đúng tên cột, kiểu dữ liệu, miền giá trị (*min/max*), danh sách enum hợp lệ, ràng buộc `NOT NULL` và `UNIQUE`. | Kiểm thử tự động bằng *Great Expectations* / *Pandera* / *TFDV*: báo lỗi ngay nếu cột `rating` nhận giá trị `6` (ngoài miền `[1..5]`) hoặc cột `price` chuyển từ `float` thành `string`. |
| **ETL Transformation Logic** | Xác minh logic chuyển đổi (join bảng, aggregate, chuẩn hóa múi giờ, mã hóa one-hot, tính rolling window 7 ngày) chính xác tuyệt đối và khớp giữa **Training Pipeline** và **Serving Pipeline**. | Phát hiện lỗi **Training-Serving Skew**: ở pipeline training tính `avg_spend_7d` bao gồm cả đơn đã hủy, còn ở pipeline serving (API real-time) lại chỉ tính đơn thành công! |
| **Idempotency & Replayability** | Chạy lại cùng một job ETL trên cùng dữ liệu đầu vào nhiều lần không tạo ra bản ghi trùng lặp hay thay đổi kết quả. | Chạy lại batch job ETL ngày 15/05 hai lần liên tiếp và kiểm chứng tổng số dòng (*row count*) và checksum tổng tiền không đổi. |
| **PII Detection & Anonymization** | Đảm bảo mọi thông tin định danh cá nhân (Họ tên, SĐT, Email, CCCD, Số thẻ, Địa chỉ chi tiết) được phát hiện và ẩn danh (*masking, hashing with salt, tokenization, differential privacy*) trước khi đưa vào tập huấn luyện. | Chạy scanner regex + NER (*Named Entity Recognition*) trên tập log chat **MiniShop SupportBot** để kiểm chứng không còn sót SĐT hay địa chỉ nhà trong dữ liệu fine-tuning; kiểm thử nguy cơ tái định danh (*Re-identification attack*) khi kết hợp các cột `birth_year + gender + ward_code`. |
| **Data Lineage & Versioning** | Khả năng truy vết nguồn gốc dữ liệu (*Lineage*) và khóa phiên bản tập dữ liệu (ví dụ dùng *DVC*, *LakeFS*, *Delta Lake*) để tái lập chính xác mô hình đã huấn luyện. | Truy vết ngược từ Model `v2.3` trên Production về đúng phiên bản Dataset `v2.3.1`, script ETL commit hash và danh sách các mẫu đã bị loại bỏ. |

> [!CAUTION]
> **Rủi ro ẩn danh nửa vời (Pseudo-Anonymization Failure):**
> Chỉ xóa cột `full_name` và `phone_number` nhưng giữ nguyên cột `user_notes` (text tự do, nơi nhân viên CSKH hay gõ *"Khách Anh Tuấn 0909xxx yêu cầu giao giờ hành chính"*) là lỗi rò rỉ PII cực kỳ phổ biến trong thực tế. QA bắt buộc phải kiểm thử PII trên **cả các trường văn bản tự do (unstructured text columns)** chứ không chỉ các cột có cấu trúc!

---

## Tóm tắt & Lưu ý đi thi (Exam Takeaways — Chương 5)

- **Input Data Testing là một Test Level riêng biệt** trong ISTQB CT-AI v2.0, thực hiện trước Model Testing vì dữ liệu định hình trực tiếp hành vi của MLS.
- Nắm chắc **6 thuộc tính chất lượng dữ liệu**: *Accuracy, Completeness, Consistency, Timeliness, Representativeness, Balance* — đặc biệt phân biệt rõ **Representativeness** (khớp phân phối thế giới thực) với **Balance** (tỷ lệ giữa các lớp).
- Nhớ cách nhận diện nhanh **6 loại Bias** qua ngữ cảnh câu hỏi:
  - *Selection Bias*: loại trừ một nhóm ngay từ cơ chế chọn nguồn.
  - *Sampling Bias*: trích mẫu không ngẫu nhiên / lệch thời điểm.
  - *Measurement Bias*: lỗi thiết bị đo hoặc biến đại diện (*proxy*) sai lệch.
  - *Label/Annotation Bias*: định kiến chủ quan hoặc guideline mơ hồ từ người gán nhãn.
  - *Historical/Societal Bias*: dữ liệu quá khứ vốn đã mang bất bình đẳng xã hội.
  - *Confirmation Bias*: chọn lọc/loại bỏ dữ liệu để củng cố niềm tin sẵn có.
- **Inter-Annotator Agreement (IAA)** (Cohen's Kappa, Fleiss' Kappa, Krippendorff's Alpha) dùng để đo tính nhất quán giữa nhiều người gán nhãn độc lập, phát hiện guideline mơ hồ hoặc nhãn nhiễu.
- **Data Leakage** luôn đi kèm dấu hiệu *"kết quả đánh giá trên tập Test cực kỳ cao nhưng thất bại thảm hại trên Production"*. Luôn nhớ nguyên tắc: **Chia Train/Val/Test TRƯỚC khi thực hiện Scaling, Imputation, Feature Selection hay SMOTE**.
- **Training-Serving Skew** là lỗi rất hay xuất hiện khi logic tiền xử lý dữ liệu ở môi trường huấn luyện khác với môi trường vận hành thực tế.

---

## Câu hỏi Luyện tập Chương 5 (6 Câu — K1 đến K3)

### Câu 1 (K1)
Trong ngữ cảnh kiểm thử Hệ thống Machine Learning theo ISTQB CT-AI v2.0, phát biểu nào sau đây mô tả **ĐÚNG NHẤT** vai trò của kiểm thử dữ liệu đầu vào (*Input Data Testing*)?
- A. Chỉ cần thực hiện sau khi mô hình đã triển khai lên môi trường Production và xảy ra sự cố.
- B. Là một mức độ kiểm thử chuyên biệt (*dedicated test level*) cần thực hiện trước khi huấn luyện mô hình và duy trì trong suốt vòng đời MLS, vì dữ liệu trực tiếp định hình logic quyết định của mô hình.
- C. Chỉ là trách nhiệm của đội ngũ Data Engineering, Tester chỉ cần kiểm thử giao diện người dùng (UI) ở mức hệ thống.
- D. Chỉ áp dụng cho bài toán Học không giám sát (*Unsupervised Learning*), không cần thiết cho Học có giám sát (*Supervised Learning*).

### Câu 2 (K2)
Hệ thống phát hiện giao dịch gian lận của **Wallet ABC** sử dụng tập dữ liệu lịch sử gồm 1.000.000 giao dịch thực tế trong 6 tháng gần nhất, trong đó 999.000 giao dịch là hợp lệ (99.9%) và 1.000 giao dịch là gian lận (0.1%) — khớp chính xác với tỷ lệ gian lận thực tế ngoài thị trường. Đánh giá nào sau đây là **CHÍNH XÁC NHẤT** về hai thuộc tính chất lượng dữ liệu của tập này?
- A. Tập dữ liệu thiếu tính đại diện (*Unrepresentative*) và cân bằng (*Balanced*).
- B. Tập dữ liệu có tính đại diện cao (*Representative*) nhưng mất cân bằng lớp nghiêm trọng (*Imbalanced*).
- C. Tập dữ liệu vừa thiếu tính đại diện (*Unrepresentative*) vừa mất tính kịp thời (*Poor Timeliness*).
- D. Tập dữ liệu vi phạm tính nhất quán (*Inconsistent*) vì số lượng hai lớp không bằng nhau.

### Câu 3 (K2)
**MiniShop** xây dựng mô hình dự đoán mức độ hài lòng của khách hàng bằng cách chỉ thu thập dữ liệu đánh giá từ những khách hàng bấm vào biểu mẫu khảo sát gửi qua email. Nhóm khách hàng bận rộn hoặc đã quá bức xúc đến mức chặn email quảng cáo không tham gia khảo sát. Đây là ví dụ điển hình nhất của loại thiên kiến nào?
- A. Measurement Bias
- B. Selection Bias
- C. Label Bias
- D. Confirmation Bias

### Câu 4 (K2)
Một nhóm QA muốn đánh giá độ tin cậy của bộ nhãn phân loại bình luận (`Tích cực / Trung tính / Tiêu cực`) cho **MiniShop** do 2 annotator độc lập thực hiện trên cùng một tập mẫu kiểm chứng. Họ tính chỉ số **Cohen's Kappa** và thu được kết quả $\kappa = 0.32$. Hành động tiếp theo nào là phù hợp **NHẤT**?
- A. Chấp nhận bộ dữ liệu và tiến hành huấn luyện mô hình ngay lập tức vì độ đồng thuận lớn hơn 0.
- B. Xóa bỏ toàn bộ dữ liệu và đổi sang thuật toán Học không giám sát.
- C. Rà soát lại tài liệu hướng dẫn gán nhãn (*Annotation Guidelines*), phân tích các mẫu bất đồng giữa hai annotator, làm rõ tiêu chí biên và đào tạo lại trước khi tiếp tục gán nhãn.
- D. Chỉ giữ lại nhãn của người gán nhãn có tốc độ làm việc nhanh hơn.

### Câu 5 (K3)
Một Data Scientist xây dựng mô hình dự đoán tỷ lệ khách hàng rời bỏ dịch vụ (*Churn Prediction*) cho **Wallet ABC** theo trình tự các bước sau:
1. Gộp toàn bộ 200.000 bản ghi khách hàng thành một bảng duy nhất.
2. Điền giá trị thiếu (`mean imputation`) và chuẩn hóa dữ liệu (`StandardScaler`) trên toàn bộ 200.000 bản ghi.
3. Áp dụng kỹ thuật sinh mẫu lớp thiểu số (`SMOTE`) trên toàn bộ bảng để cân bằng tỷ lệ Churn 50/50.
4. Chia ngẫu nhiên bảng kết quả thành Train (80%) và Test (20%).

Mô hình đạt `F1-score = 0.97` trên tập Test, nhưng khi triển khai thật chỉ đạt `F1-score = 0.58`. Nguyên nhân gốc rễ nào giải thích chính xác nhất hiện tượng này?
- A. Số lượng 200.000 bản ghi là quá ít để chia tỷ lệ 80/20.
- B. Xảy ra **Data Leakage** nghiêm trọng do thực hiện Imputation, Scaling và đặc biệt là SMOTE trên toàn bộ dữ liệu trước khi chia Train/Test, khiến các mẫu tổng hợp có liên hệ chặt chẽ với tập Test lọt vào tập Train.
- C. Thuật toán gặp lỗi *Underfitting* vì tỷ lệ lớp bị cân bằng 50/50.
- D. Tập Test thiếu tính nhất quán (*Consistency*) do sử dụng `StandardScaler`.

### Câu 6 (K3)
Đội QA đang kiểm thử pipeline thu thập dữ liệu chat CSKH để fine-tune **MiniShop SupportBot**. Bản đặc tả yêu cầu dữ liệu huấn luyện không được chứa bất kỳ thông tin định danh cá nhân (PII) nào. Kỹ sư dữ liệu báo cáo đã xóa hoàn toàn các cột `customer_name`, `phone_number`, `email` và `address` khỏi bảng cơ sở dữ liệu trước khi xuất dữ liệu. Với vai trò QA Engineer, kiểm thử nào dưới đây là **QUAN TRỌNG NHẤT** bạn cần bổ sung để phát hiện rủi ro PII còn sót lại?
- A. Kiểm tra xem kích thước file xuất ra có nhỏ hơn file ban đầu hay không.
- B. Chạy công cụ quét PII (Regex kết hợp mô hình NER) trên chính nội dung văn bản hội thoại tự do (*unstructured chat messages*) để phát hiện SĐT, địa chỉ, số tài khoản mà khách hàng hoặc nhân viên tự gõ trong đoạn chat, đồng thời kiểm tra nguy cơ tái định danh từ các cột tổ hợp còn lại.
- C. Chỉ kiểm tra lại tên các cột (*schema*) xem 4 cột trên đã bị xóa chưa là đủ đảm bảo 100% không còn PII.
- D. Chuyển toàn bộ đoạn chat sang chữ in hoa để ẩn danh thông tin.

---

### Đáp án & Giải thích Chi tiết (Chương 5)

<details>
<summary>Nhấn để xem đáp án và giải thích chi tiết (Câu 1–6)</summary>

1. **Đáp án: B (K1)**
   - **Giải thích:** Theo ISTQB CT-AI v2.0, dữ liệu huấn luyện đóng vai trò định hình hành vi mô hình tương đương mã nguồn trong phần mềm truyền thống, do đó Input Data Testing là một Test Level chuyên biệt cần thực hiện sớm (trước Model Training) và xuyên suốt vòng đời MLS. A sai vì phát hiện ở Production quá muộn; C sai vì QA đóng vai trò thiết yếu trong kiểm thử chất lượng dữ liệu, bias, schema và pipeline; D sai vì Supervised Learning phụ thuộc cực kỳ nặng vào chất lượng dữ liệu và nhãn.

2. **Đáp án: B (K2)**
   - **Giải thích:** Tập dữ liệu phản ánh đúng tỷ lệ gian lận thực tế 0.1% ngoài thị trường và được lấy trong 6 tháng gần nhất nên có tính đại diện (**Representative**) và kịp thời (**Timeliness**). Tuy nhiên tỷ lệ 99.9% vs 0.1% là mất cân bằng lớp nghiêm trọng (**Imbalanced**), đòi hỏi chiến lược xử lý chuyên biệt khi huấn luyện và lựa chọn metric phù hợp (như Precision/Recall/PR-AUC thay vì Accuracy).

3. **Đáp án: B (K2)**
   - **Giải thích:** **Selection Bias** (cụ thể là *Self-Selection / Non-Response Bias*) xảy ra khi cơ chế chọn mẫu tự nó loại bỏ một nhóm quần thể quan trọng (khách hàng bức xúc chặn email không bao giờ xuất hiện trong mẫu). Measurement Bias liên quan đến công cụ/biến đo; Label Bias do người gán nhãn; Confirmation Bias do con người chủ động lọc bỏ dữ liệu trái định kiến.

4. **Đáp án: C (K2)**
   - **Giải thích:** Giá trị Cohen's Kappa $\kappa = 0.32$ nằm ở mức thấp (*Fair*), chứng tỏ hai annotator bất đồng rất nhiều (chỉ hơn mức trùng ngẫu nhiên một chút). Nguyên nhân phổ biến nhất là hướng dẫn gán nhãn chưa rõ ràng ở các trường hợp biên. Cần rà soát lại *Annotation Guidelines*, thảo luận các mẫu bất đồng và hiệu chỉnh lại quy trình gán nhãn thay vì tiếp tục huấn luyện trên dữ liệu nhiễu.

5. **Đáp án: B (K3)**
   - **Giải thích:** Đây là kịch bản **Preprocessing & Oversampling Data Leakage** kinh điển. Khi áp dụng `StandardScaler`, `Imputation` và đặc biệt là `SMOTE` (nội suy giữa các điểm lân cận) trước khi chia Train/Test, các mẫu nhân tạo tạo ra từ điểm thuộc tập Test sẽ rơi vào tập Train. Mô hình dễ dàng "nhận ra" gần như y hệt mẫu trong tập Test (`F1 = 0.97` ảo), nhưng hoàn toàn thất bại khi gặp khách hàng mới thực sự trên Production (`F1 = 0.58`). Quy tắc bắt buộc: **Split trước, sau đó chỉ fit scaler/imputer và áp dụng SMOTE trên tập Train!**

6. **Đáp án: B (K3)**
   - **Giải thích:** Xóa các cột có cấu trúc (`phone_number`, `email`...) chỉ mới xử lý bề nổi. Trong dữ liệu hội thoại CSKH (*unstructured text*), khách hàng và nhân viên thường xuyên nhắn trực tiếp số điện thoại, địa chỉ giao hàng, số tài khoản hoàn tiền vào khung chat. QA bắt buộc phải kiểm thử phát hiện và làm mờ/ẩn danh (*redaction/anonymization*) ngay trong nội dung văn bản tự do, cũng như rà soát khả năng tái định danh (*quasi-identifiers*).

</details>

---

> **Tiếp theo:** [Chương 6 — Kiểm thử Mô hình Machine Learning (Model Testing for ML Systems)](./06-chuong-6-kiem-thu-mo-hinh-ml.md)
