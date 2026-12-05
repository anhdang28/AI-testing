# Chương 1: Giới thiệu về Trí tuệ Nhân tạo (Introduction to Artificial Intelligence)

> [!NOTE]
> **Trọng số đề thi ISTQB CT-AI v2.0**: **6 câu hỏi (~15% đề thi)** — chủ yếu ở cấp độ nhận thức **K1 (Remember)** và **K2 (Understand)**. Đây là chương nền tảng giúp QA phân biệt rõ bản chất hệ thống AI với phần mềm truyền thống, hiểu cấu trúc công nghệ và bối cảnh pháp lý quốc tế.

---

## Mục tiêu học tập (Learning Objectives)

Sau khi hoàn thành Chương 1, bạn sẽ nắm vững:
- **AI-1.1 (K2)**: Phân biệt hệ thống dựa trên AI (*AI-based Systems*) với hệ thống phần mềm truyền thống (*Conventional Deterministic Systems*).
- **AI-1.2 (K1/K2)**: Phân loại năng lực AI (*Narrow, General, Super AI*) và các công nghệ triển khai (*Symbolic AI, Machine Learning, Deep Learning, Generative AI / LLMs*).
- **AI-1.3 (K2)**: Lựa chọn và đánh giá tác động của phần cứng AI (*CPU, GPU, TPU, NPU*), mô hình triển khai (*Cloud, On-Premises, Edge*) và các AI Frameworks lên hoạt động kiểm thử.
- **AI-1.4 (K2)**: Hiểu vai trò của các tiêu chuẩn và quy định pháp lý trọng yếu đối với AI như **EU AI Act**, **ISO/IEC 42001**, **ISO/IEC 25059** và **NIST AI RMF**.

---

## 1.1. Hệ thống AI vs. Hệ thống Phần mềm Truyền thống

Trong phần mềm truyền thống (*Conventional Software*), lập trình viên viết ra **luật tường minh** (*explicit rules*): đưa dữ liệu vào, hệ thống chạy qua tập câu lệnh `if-else` cố định và trả về kết quả tất định (*deterministic*).

Ngược lại, trong hệ thống dựa trên AI hiện đại (*ML-based / GenAI Systems*), con người cung cấp **dữ liệu và mục tiêu** (hoặc prompt + ngữ cảnh); hệ thống tự học quy luật ẩn từ dữ liệu để tạo ra mô hình (*model*) và suy luận kết quả mang tính xác suất (*probabilistic*).

```mermaid
flowchart LR
    subgraph Conventional["Phần mềm truyền thống (Deterministic)"]
        direction LR
        D1["Dữ liệu đầu vào"] --> P1["Chương trình (Luật tường minh)"]
        R1["Quy tắc nghiệp vụ (Code)"] --> P1
        P1 --> O1["Kết quả cố định 100%"]
    end

    subgraph AI_System["Hệ thống Machine Learning (Probabilistic)"]
        direction LR
        D2["Dữ liệu huấn luyện"] --> T["Quá trình Huấn luyện"]
        L2["Nhãn / Mục tiêu"] --> T
        T --> M["Mô hình AI (Trọng số ẩn)"]
        D3["Dữ liệu mới"] --> M
        M --> O2["Dự đoán + Độ tin cậy (Probabilistic)"]
    end
```

### Bảng so sánh góc nhìn QA

| Tiêu chí so sánh | Phần mềm truyền thống | Hệ thống dựa trên AI (AI-based System) |
| :--- | :--- | :--- |
| **Cách hình thành hành vi** | Lập trình tường minh bằng mã nguồn | Học từ dữ liệu huấn luyện hoặc tri thức mô hình nền tảng |
| **Tính chất đầu ra** | Tất định (*Deterministic*) — cùng input luôn ra cùng output | Xác suất (*Probabilistic*) — có thể khác nhau giữa các lần chạy |
| **Test Oracle (Chuẩn đối chiếu)** | Rõ ràng theo đặc tả (Specification) | Thường mơ hồ (*Test Oracle Problem*), phải dùng ngưỡng thống kê |
| **Tiêu chí đạt (Pass Criteria)** | 100% pass các test case chức năng cốt lõi | Ngưỡng chất lượng (ví dụ: F1 ≥ 0.88, Hallucination < 2%) |
| **Nguyên nhân lỗi chính** | Lỗi logic code, lỗi cấu hình, lỗi tích hợp | Lỗi dữ liệu (*bias, drift, leakage*), lỗi mô hình, lỗi prompt, *và* lỗi code tích hợp |
| **Hành vi theo thời gian** | Ổn định trừ khi sửa code hoặc môi trường | Có thể suy thoái (*Model Decay*) do dữ liệu thực tế thay đổi (*Drift*) |

> [!IMPORTANT]
> **Góc nhìn thực tế tại `MiniShop`**: Một hệ thống thương mại điện tử hoàn chỉnh **không bao giờ chỉ có AI**. Trong `MiniShop`, giỏ hàng, tính thuế VAT và cổng thanh toán là thành phần **truyền thống tất định**, còn thanh gợi ý sản phẩm, chống gian lận `Wallet ABC` và chatbot `MiniShop SupportBot` là các thành phần **AI**. QA phải kiểm thử cả thành phần AI, thành phần truyền thống, lẫn **điểm tích hợp** giữa chúng.

---

## 1.2. Phân loại AI theo Năng lực & Công nghệ

### A. Ba cấp độ năng lực AI (Capability Levels)

1. **Narrow AI (Weak AI — AI hẹp)**: Chuyên giải quyết một hoặc một tập tác vụ xác định rõ ràng (nhận diện khuôn mặt, dịch thuật, phân loại gian lận, trả lời câu hỏi khách hàng). **100% hệ thống AI đang vận hành thương mại hiện nay — kể cả các LLM tiên tiến nhất — đều thuộc Narrow AI** vì chúng vẫn thiếu nhận thức tổng quát và khả năng tự thích nghi mọi lĩnh vực như con người.
2. **General AI (AGI / Strong AI — AI tổng quát)**: Hệ thống giả định có năng lực tư duy, học hỏi và chuyển giao kiến thức linh hoạt trên mọi lĩnh vực ngang bằng trí tuệ con người. Hiện mới dừng ở mức nghiên cứu lý thuyết.
3. **Super AI (ASI — Siêu AI)**: Khái niệm triết học/tương lai về trí tuệ nhân tạo vượt trội hoàn toàn nhân loại trên mọi khía cạnh khoa học, sáng tạo và xã hội.

### B. Hệ sinh thái Công nghệ AI (AI Technology Taxonomy)

```mermaid
flowchart TD
    AI["Artificial Intelligence (Trí tuệ nhân tạo)"]
    AI --> Sym["Symbolic AI (Luật logic, Expert Systems, Knowledge Graphs)"]
    AI --> ML["Machine Learning (Học từ dữ liệu)"]
    ML --> Classic["Classical ML (Decision Trees, SVM, Random Forest, XGBoost)"]
    ML --> DL["Deep Learning (Mạng nơ-ron nhiều lớp)"]
    DL --> Disc["Discriminative DL (CNN cho ảnh, RNN/Transformer phân loại)"]
    DL --> GenAI["Generative AI (Sinh văn bản, ảnh, mã nguồn, âm thanh)"]
    GenAI --> LLM["Large Language Models (LLMs - Transformer Architecture)"]
    LLM --> RAG["RAG & Agentic Systems (Truy xuất tri thức + Gọi công cụ)"]
```

| Nhánh công nghệ | Nguyên lý cốt lõi | Điểm mạnh | Thách thức nổi bật với QA |
| :--- | :--- | :--- | :--- |
| **Symbolic AI (GOFAI)** | Luật `IF-THEN`, cây suy diễn, ontology | Minh bạch, giải thích được 100%, không cần dữ liệu lớn | Khó bảo trì khi luật phình to, kém hiệu quả với ảnh/ngôn ngữ tự nhiên |
| **Classical Machine Learning** | Trích xuất đặc trưng (*Feature Engineering*) + thuật toán thống kê | Nhanh, ít tốn tài nguyên, dễ diễn giải hơn Deep Learning | Phụ thuộc mạnh chất lượng đặc trưng và dữ liệu dạng bảng (*tabular data*) |
| **Deep Learning (Neural Networks)** | Tự động học biểu diễn phân tầng qua nhiều lớp nơ-ron | Vượt trội với dữ liệu phi cấu trúc (ảnh, giọng nói, văn bản) | Tính hộp đen (*black-box*), tốn dữ liệu & GPU, nhạy cảm với *adversarial noise* |
| **Generative AI & LLMs** | Học phân phối xác suất ngôn ngữ/nội dung ở quy mô khổng lồ | Đa năng, hiểu ngữ cảnh linh hoạt, hỗ trợ hội thoại và gọi công cụ | Ảo giác (*Hallucination*), phi tất định, *Prompt Injection*, chi phí token & độ trễ |

---

## 1.3. Phần cứng AI, Mô hình Triển khai & Frameworks

Một kỹ sư QA kiểm thử hệ thống AI không thể bỏ qua hạ tầng chạy mô hình, bởi vì **cùng một mô hình AI chạy trên phần cứng hoặc kiểu lượng tử hóa (*quantization*) khác nhau có thể thay đổi độ chính xác, độ trễ và tiêu thụ năng lượng**.

### A. So sánh Phần cứng AI (AI Hardware)

| Loại phần cứng | Kiến trúc đặc trưng | Điểm mạnh & Trường hợp sử dụng | Lưu ý kiểm thử cho QA |
| :--- | :--- | :--- | :--- |
| **CPU** *(Central Processing Unit)* | Ít nhân mạnh, tối ưu xử lý tuần tự đa nhiệm | Huấn luyện Classical ML nhỏ, suy luận (*inference*) lưu lượng thấp, tiền xử lý dữ liệu | Kiểm tra nghẽn cổ chai (*bottleneck*) khi lưu lượng đồng thời tăng cao |
| **GPU** *(Graphics Processing Unit)* | Hàng nghìn nhân xử lý song song phép nhân ma trận | Chuẩn vàng cho huấn luyện Deep Learning, fine-tuning và chạy LLM trên cloud/server | Kiểm tra tràn bộ nhớ VRAM (*OOM*), sai số dấu phẩy động FP16/BF16 so với FP32 |
| **TPU** *(Tensor Processing Unit)* | Vi mạch ASIC thiết kế riêng cho phép toán tensor | Huấn luyện và suy luận quy mô cực lớn trên hạ tầng đám mây chuyên dụng | Kiểm tra tương thích framework và hiệu năng theo lô (*batch size*) |
| **NPU / AI Accelerator** *(Neural Processing Unit)* | Mạch tiêu thụ điện cực thấp tích hợp trên điện thoại, xe hơi, IoT | Chạy **Edge AI** trực tiếp trên thiết bị đầu cuối (nhận diện khuôn mặt, lọc giọng nói) | Kiểm thử nhiệt độ thiết bị, hao pin, suy giảm độ chính xác sau nén mô hình (*quantization/pruning*) |

### B. Ba Mô hình Triển khai (Hosting / Deployment Models)

| Mô hình triển khai | Ví dụ tại hệ sinh thái `MiniShop` | Ưu điểm chính | Rủi ro QA phải kiểm tra |
| :--- | :--- | :--- | :--- |
| **Cloud AI (API / Managed)** | `MiniShop SupportBot` gọi LLM qua API đám mây | Mở rộng nhanh, tiếp cận mô hình nền tảng mạnh, không phải quản trị GPU | Rò rỉ PII ra ngoài, độ trễ mạng, giới hạn tốc độ (*rate limit*), nhà cung cấp âm thầm đổi phiên bản mô hình |
| **On-Premises (Private Data Center)** | Hệ thống chấm điểm tín dụng/gian lận `Wallet ABC` đặt tại trung tâm dữ liệu riêng | Kiểm soát toàn diện dữ liệu nhạy cảm, tuân thủ quy định ngân hàng/tài chính | Chi phí vận hành GPU cao, giới hạn khả năng mở rộng đột biến (*traffic spike*) |
| **Edge AI (On-Device)** | Ứng dụng di động `MiniShop` quét mã vạch & tìm kiếm sản phẩm bằng camera offline | Độ trễ cực thấp, hoạt động khi mất mạng, giữ dữ liệu tại thiết bị | Giới hạn RAM/Pin, phân mảnh thiết bị (Android/iOS), khó cập nhật mô hình đồng loạt |

### C. AI Frameworks & Môi trường Phát triển

Các công cụ phổ biến trong vòng đời phát triển AI mà QA thường tiếp xúc:
- **Classical ML & Xử lý dữ liệu**: `scikit-learn`, `XGBoost`, `LightGBM`, `pandas`, `NumPy`.
- **Deep Learning**: `PyTorch`, `TensorFlow / Keras`, `JAX`.
- **GenAI, LLMs & RAG**: `Hugging Face Transformers`, `vLLM`, `LangChain`, `LlamaIndex`.
- **Tương thích & Triển khai đa nền tảng**: `ONNX` (*Open Neural Network Exchange*), `TensorRT`.

> [!TIP]
> **Bẫy kỹ thuật khi kiểm thử đa nền tảng**: Khi đội kỹ thuật chuyển đổi mô hình từ `PyTorch` sang định dạng `ONNX` hoặc nén từ `FP32` xuống `INT8` để chạy trên Edge/Server nhanh hơn, QA **bắt buộc phải chạy Back-to-Back Testing** giữa mô hình gốc và mô hình sau chuyển đổi để xác minh sai số dự đoán không vượt quá ngưỡng cho phép.

---

## 1.4. Tiêu chuẩn & Quy định Pháp lý về AI (Standards & Regulations)

Trong ISTQB CT-AI v2.0, yếu tố tuân thủ pháp lý và quản trị rủi ro (*AI Governance*) trở thành một phần thiết yếu của kiểm thử chất lượng AI.

### A. Khung phân loại 4 mức rủi ro của EU AI Act

```mermaid
flowchart TD
    EU["EU AI Act - Phân loại hệ thống AI theo mức rủi ro"]
    EU --> U["1. Unacceptable Risk (Rủi ro không thể chấp nhận) - BỊ CẤM"]
    EU --> H["2. High Risk (Rủi ro cao) - KIỂM ĐỊNH NGHIÊM NGẶT"]
    EU --> L["3. Limited Risk (Rủi ro hạn chế) - NGHĨA VỤ MINH BẠCH"]
    EU --> M["4. Minimal Risk (Rủi ro tối thiểu) - TỰ NGUYỆN TUÂN THỦ"]

    U --> U1["Chấm điểm công dân (Social Scoring), thao túng hành vi vô thức"]
    H --> H1["Tín dụng, tuyển dụng, y tế, hạ tầng thiết yếu, sinh trắc học"]
    L --> L1["Chatbot (MiniShop SupportBot), nội dung Deepfake/AI tạo sinh"]
    M --> M1["Bộ lọc spam cơ bản, AI trong trò chơi điện tử"]
```

| Mức rủi ro (EU AI Act) | Nghĩa vụ chính tác động trực tiếp đến QA | Ví dụ minh họa |
| :--- | :--- | :--- |
| **Unacceptable Risk** | Cấm tuyệt đối triển khai và thương mại hóa tại EU | Hệ thống chấm điểm xã hội, khai thác điểm yếu trẻ em |
| **High Risk** | Phải có hồ sơ kỹ thuật, quản trị chất lượng dữ liệu, nhật ký kiểm toán (*audit log*), cơ chế giám sát con người (*Human Oversight*), đánh giá độ chính xác/độ bền vững/an ninh mạng nghiêm ngặt | Mô hình duyệt hạn mức vay của `Wallet ABC`, AI sàng lọc CV tuyển dụng |
| **Limited Risk** | Nghĩa vụ minh bạch: người dùng phải được thông báo rõ họ đang tương tác với AI hoặc xem nội dung do AI tạo ra | `MiniShop SupportBot` phải gắn nhãn rõ *"Trợ lý AI tự động"* |
| **Minimal Risk** | Không áp đặt nghĩa vụ pháp lý bắt buộc mới, khuyến khích áp dụng quy tắc ứng xử tự nguyện | Gợi ý lọc spam hoặc tối ưu sắp xếp giao diện cơ bản |

### B. Các Tiêu chuẩn Quốc tế trọng yếu khác

- **ISO/IEC 42001**: Tiêu chuẩn quốc tế về **Hệ thống quản lý AI (AIMS — Artificial Intelligence Management System)**, giúp tổ chức thiết lập chính sách quản trị, đánh giá rủi ro và kiểm toán vòng đời AI một cách bài bản (tương tự ISO 27001 cho bảo mật thông tin).
- **ISO/IEC 25059**: Mô hình chất lượng sản phẩm dành riêng cho hệ thống AI (mở rộng từ ISO/IEC 25010) — sẽ học chi tiết ở [Chương 2](./02-chuong-2-dac-tinh-chat-luong-he-thong-ai.md).
- **ISO/IEC TR 29119-11**: Hướng dẫn chính thức về kiểm thử các hệ thống dựa trên AI.
- **NIST AI RMF** *(AI Risk Management Framework)*: Khung quản trị rủi ro AI của Mỹ xoay quanh 4 trụ cột: **Govern – Map – Measure – Manage**.

---

## Tóm tắt & Lưu ý đi thi (Exam Summary)

> [!CAUTION]
> **Những bẫy dễ mất điểm nhất trong Chương 1 CT-AI v2.0**:
> 1. **Nhầm LLM là General AI (AGI)**: Dù LLM có thể làm thơ, viết code và trò chuyện như người, theo ISTQB nó vẫn là **Narrow AI** (được đào tạo trên bài toán dự đoán ngôn ngữ/nội dung), không phải AGI.
> 2. **Nhầm lẫn vai trò phần mềm truyền thống trong hệ thống AI**: Một hệ thống AI-based luôn là sự kết hợp giữa thành phần AI và thành phần phần mềm truyền thống; các kỹ thuật kiểm thử truyền thống (như phân vùng tương đương, giá trị biên, tích hợp API) vẫn hoàn toàn cần thiết.
> 3. **Bỏ qua nghĩa vụ minh bạch của Limited Risk trong EU AI Act**: Chatbot chăm sóc khách hàng thường thuộc nhóm *Limited Risk* (cần minh bạch rằng đang nói chuyện với AI), trong khi chấm điểm tín dụng/tuyển dụng/y tế thuộc *High Risk*.
> 4. **Đánh đồng GPU với NPU**: GPU tối ưu cho huấn luyện và suy luận quy mô lớn trên server/cloud; NPU tối ưu cho suy luận tiết kiệm năng lượng ngay tại thiết bị biên (*Edge AI*).

---

## Bài tập luyện tập Chương 1 (6 câu hỏi K1–K2)

### Câu 1 (K1)
Phát biểu nào sau đây mô tả **chính xác nhất** cấp độ năng lực của các mô hình ngôn ngữ lớn (LLMs) và hệ thống nhận diện gian lận đang triển khai thương mại hiện nay?
- A. General AI (AGI) vì chúng có thể trả lời câu hỏi thuộc nhiều lĩnh vực khác nhau.
- B. Narrow AI (Weak AI) vì chúng được thiết kế cho một phạm vi tác vụ xác định dù năng lực xử lý rất rộng.
- C. Super AI (ASI) vì tốc độ xử lý văn bản của chúng vượt xa con người.
- D. Symbolic AI vì chúng luôn sử dụng các câu lệnh điều kiện `IF-THEN` cố định.

### Câu 2 (K2)
So với phần mềm truyền thống tất định, đặc điểm nào sau đây tạo ra thách thức **trực tiếp nhất** đối với việc xác định kết quả mong đợi (*Test Oracle*) khi kiểm thử một hệ thống AI?
- A. Hệ thống AI không bao giờ có thành phần giao diện người dùng.
- B. Hành vi hệ thống AI được học từ dữ liệu và thường mang tính xác suất (*probabilistic*), không tuân theo tập luật cứng nhắc duy nhất.
- C. Hệ thống AI luôn chạy chậm hơn phần mềm truyền thống.
- D. Hệ thống AI không thể kiểm thử ở mức độ hệ thống (*System Testing*).

### Câu 3 (K2)
Một công ty thương mại điện tử `MiniShop` muốn triển khai tính năng quét hình ảnh sản phẩm trực tiếp trên điện thoại khách hàng ngay cả khi **không có kết nối Internet** và cần phản hồi dưới 150ms. Mô hình triển khai và loại phần cứng phù hợp nhất là gì?
- A. Cloud AI chạy trên cụm TPU tập trung.
- B. On-Premises AI chạy trên máy chủ GPU tại trung tâm dữ liệu công ty.
- C. Edge AI tận dụng NPU (AI Accelerator) tích hợp trên thiết bị di động.
- D. Symbolic AI chạy hoàn toàn qua API bên thứ ba.

### Câu 4 (K2)
Trong quá trình tối ưu hóa mô hình phát hiện gian lận của `Wallet ABC`, đội ngũ kỹ sư chuyển đổi mô hình từ `PyTorch (FP32)` sang định dạng `ONNX (INT8)` để giảm độ trễ suy luận. Hoạt động kiểm thử nào QA cần ưu tiên thực hiện ngay sau bước chuyển đổi này?
- A. Chỉ kiểm tra xem tệp mô hình mới có dung lượng nhỏ hơn tệp cũ hay không.
- B. Thực hiện kiểm thử đối chiếu (*Back-to-Back Testing*) giữa mô hình gốc và mô hình sau chuyển đổi trên cùng tập dữ liệu kiểm thử để đánh giá mức độ suy giảm độ chính xác và độ trễ.
- C. Huấn luyện lại toàn bộ mô hình từ đầu mà không cần so sánh với phiên bản cũ.
- D. Bỏ qua kiểm thử độ chính xác vì chuyển đổi định dạng không bao giờ ảnh hưởng đến đầu ra số học.

### Câu 5 (K2)
Theo khung phân loại rủi ro của **EU AI Act**, một hệ thống AI tự động đánh giá hồ sơ và quyết định **từ chối hoặc phê duyệt hạn mức tín dụng** của khách hàng thuộc nhóm rủi ro nào?
- A. Minimal Risk (Rủi ro tối thiểu).
- B. Limited Risk (Rủi ro hạn chế).
- C. High Risk (Rủi ro cao).
- D. Unacceptable Risk (Rủi ro không thể chấp nhận).

### Câu 6 (K1)
Tiêu chuẩn quốc tế nào dưới đây tập trung vào việc thiết lập **Hệ thống quản lý Trí tuệ nhân tạo (AIMS — Artificial Intelligence Management System)** ở cấp độ tổ chức?
- A. ISO/IEC 42001.
- B. ISO/IEC 25010.
- C. IEEE 829.
- D. WCAG 2.1.

---

<details>
<summary><strong>Xem Đáp án & Giải thích chi tiết (Chương 1)</strong></summary>

1. **Đáp án: B**
   - **Giải thích**: Theo ISTQB CT-AI v2.0, tất cả hệ thống AI thương mại hiện tại — bao gồm cả các LLM hiện đại — đều được phân loại là **Narrow AI (Weak AI)**. AGI và ASI vẫn mang tính lý thuyết, còn LLM thuộc nhóm *Sub-symbolic / Deep Learning*, không phải Symbolic AI.

2. **Đáp án: B**
   - **Giải thích**: Vì hành vi hệ thống AI được suy luận thống kê/xác suất từ dữ liệu thay vì mã hóa thành luật tất định, QA khó có thể định nghĩa một kết quả chính xác tuyệt đối cho từng đầu vào đơn lẻ — đây là gốc rễ của *Test Oracle Problem*.

3. **Đáp án: C**
   - **Giải thích**: Yêu cầu hoạt động **offline** và độ trễ cực thấp (<150ms) là kịch bản điển hình của **Edge AI** chạy ngay trên thiết bị đầu cuối, tận dụng **NPU** để tối ưu tốc độ suy luận và tiết kiệm pin.

4. **Đáp án: B**
   - **Giải thích**: Quá trình chuyển đổi framework và nén mô hình (*quantization* từ FP32 sang INT8) có thể gây sai số làm tròn và làm thay đổi kết quả phân loại ở các ca biên. *Back-to-Back Testing* giúp định lượng chính xác độ lệch giữa hai phiên bản.

5. **Đáp án: C**
   - **Giải thích**: Trong **EU AI Act**, chấm điểm tín dụng (*creditworthiness evaluation*) ảnh hưởng trực tiếp đến quyền lợi tài chính cơ bản của công dân nên được xếp vào nhóm **High Risk**, đòi hỏi đánh giá chất lượng, minh bạch, giám sát con người và kiểm toán nghiêm ngặt.

6. **Đáp án: A**
   - **Giải thích**: **ISO/IEC 42001** là tiêu chuẩn quốc tế đầu tiên về Hệ thống quản lý AI (AIMS). ISO/IEC 25010 là mô hình chất lượng phần mềm tổng quát (được mở rộng thành ISO/IEC 25059 cho AI), IEEE 829 là chuẩn tài liệu kiểm thử cũ, WCAG 2.1 là chuẩn khả năng tiếp cận web.

</details>

---

[← Từ điển Thuật ngữ Song ngữ](./00-tu-vung-song-ngu-ct-ai.md) | [Trang chủ CT-AI v2.0](./README.md) | [Chương 2: Đặc tính Chất lượng Hệ thống AI →](./02-chuong-2-dac-tinh-chat-luong-he-thong-ai.md)
