# Từ điển Thuật ngữ Song ngữ ISTQB CT-AI v2.0 (EN–VI Bilingual Glossary)

> [!NOTE]
> Tài liệu này tổng hợp **85+ thuật ngữ cốt lõi** theo chuẩn **ISTQB Certified Tester AI Testing (CT-AI) Syllabus v2.0** và hệ sinh thái kiểm thử Generative AI/LLM. Khi đi thi ISTQB bằng tiếng Anh, việc nắm chính xác thuật ngữ gốc (English) kết hợp hiểu bản chất bằng tiếng Việt giúp bạn tránh bẫy từ khóa (*keyword traps*) trong câu hỏi trắc nghiệm K1–K3.

---

## Mục lục theo nhóm chủ đề

1. [Nền tảng AI & Kiến trúc hệ thống (AI Foundations)](#1-nền-tảng-ai--kiến-trúc-hệ-thống-ai-foundations)
2. [Đặc tính chất lượng & Chuẩn ISO/IEC 25059 (Quality & ISO 25059)](#2-đặc-tính-chất-lượng--chuẩn-isoiec-25059-quality--iso-25059)
3. [Machine Learning & Chỉ số đánh giá (Machine Learning & Metrics)](#3-machine-learning--chỉ-số-đánh-giá-machine-learning--metrics)
4. [Kiểm thử Hệ thống AI, LLM & Red Teaming (AI/LLM Testing & Red Teaming)](#4-kiểm-thử-hệ-thống-ai-llm--red-teaming-aillm-testing--red-teaming)
5. [Kiểm thử Dữ liệu, Mô hình & MLOps (Data, Model & MLOps Testing)](#5-kiểm-thử-dữ-liệu-mô-hình--mlops-data-model--mlops-testing)
6. [Ứng dụng GenAI cho QA (GenAI for QA — Cầu nối CT-GenAI)](#6-ứng-dụng-genai-cho-qa-genai-for-qa--cầu-nối-ct-genai)

---

## 1. Nền tảng AI & Kiến trúc hệ thống (AI Foundations)

| Thuật ngữ tiếng Anh | Thuật ngữ tiếng Việt | Giải thích bản chất & Ví dụ QA thực tế |
| :--- | :--- | :--- |
| **AI-based System** | Hệ thống dựa trên AI | Hệ thống phần mềm tích hợp ít nhất một thành phần AI (ML model, LLM, rule-based reasoning engine) cùng các thành phần phần mềm truyền thống. Ví dụ: Website `MiniShop` dùng ML gợi ý sản phẩm nhưng giỏ hàng vẫn là logic tất định. |
| **Deterministic System** | Hệ thống tất định | Cùng một đầu vào và trạng thái luôn cho ra chính xác một đầu ra duy nhất. Ví dụ: Hàm tính tổng tiền đơn hàng trong `MiniShop`. |
| **Probabilistic System** | Hệ thống xác suất | Đầu ra mang tính xác suất, có thể dao động giữa các lần chạy hoặc phụ thuộc ngưỡng tin cậy (*confidence threshold*). Ví dụ: Mô hình chấm điểm gian lận giao dịch `Wallet ABC`. |
| **Narrow AI (Weak AI)** | AI hẹp | AI được thiết kế giải quyết một hoặc một nhóm tác vụ cụ thể (phân loại ảnh, chatbot hỗ trợ khách hàng). Mọi hệ thống AI thương mại hiện nay đều là Narrow AI. |
| **General AI (AGI / Strong AI)** | AI tổng quát | AI giả định có năng lực suy luận, học hỏi đa lĩnh vực tương đương con người; hiện vẫn ở mức nghiên cứu lý thuyết. |
| **Super AI (ASI)** | Siêu AI | Khái niệm AI vượt xa trí tuệ con người trên mọi phương diện; chưa tồn tại trong thực tế. |
| **Symbolic AI (GOFAI)** | AI ký hiệu | AI dựa trên luật logic rõ ràng (*if-then rules*), đồ thị tri thức và suy diễn hình thức (*Expert Systems*). Dễ giải thích nhưng kém linh hoạt với dữ liệu phi cấu trúc. |
| **Sub-symbolic AI** | AI phi ký hiệu | AI học biểu diễn ẩn từ dữ liệu số lượng lớn (như Neural Networks, Deep Learning); mạnh với ảnh/văn bản nhưng thường là hộp đen (*black-box*). |
| **Foundation Model** | Mô hình nền tảng | Mô hình quy mô rất lớn được huấn luyện trước (*pretrained*) trên tập dữ liệu đa dạng khổng lồ, có thể thích ứng cho nhiều tác vụ hạ nguồn (*downstream tasks*). |
| **Large Language Model (LLM)** | Mô hình ngôn ngữ lớn | Foundation Model chuyên xử lý và sinh ngôn ngữ tự nhiên dựa trên kiến trúc Transformer (dự đoán token tiếp theo). Ví dụ: Động cơ đứng sau `MiniShop SupportBot`. |
| **Generative AI (GenAI)** | AI tạo sinh | Nhánh AI có khả năng tạo ra nội dung mới (văn bản, mã nguồn, hình ảnh, âm thanh) thay vì chỉ phân loại hay dự đoán nhãn. |
| **Retrieval-Augmented Generation (RAG)** | Sinh tăng cường truy xuất | Kiến trúc kết hợp bộ tìm kiếm tài liệu (*Retriever*) với LLM (*Generator*) để neo câu trả lời vào nguồn tri thức nội bộ mới nhất, giảm ảo giác. |
| **AI Agent / Agentic AI** | Tác tử AI | Hệ thống AI có khả năng tự lập kế hoạch, gọi công cụ bên ngoài (*tool calling / function calling*), đọc kết quả và lặp lại nhiều bước để đạt mục tiêu. |
| **Edge AI** | AI tại biên | Chạy suy luận AI trực tiếp trên thiết bị đầu cuối (điện thoại, camera, cảm biến IoT) để giảm độ trễ và bảo vệ quyền riêng tư dữ liệu. |
| **EU AI Act** | Đạo luật AI của Liên minh Châu Âu | Khung pháp lý phân loại hệ thống AI theo 4 mức rủi ro: *Unacceptable Risk* (cấm), *High Risk* (kiểm soát nghiêm ngặt), *Limited Risk* (minh bạch), *Minimal Risk*. |
| **ISO/IEC 42001** | Chuẩn hệ thống quản lý AI (AIMS) | Tiêu chuẩn quốc tế đầu tiên về Hệ thống quản lý Trí tuệ nhân tạo, hướng dẫn quản trị rủi ro, tuân thủ và cải tiến liên tục cho tổ chức phát triển/vận hành AI. |

---

## 2. Đặc tính chất lượng & Chuẩn ISO/IEC 25059 (Quality & ISO 25059)

| Thuật ngữ tiếng Anh | Thuật ngữ tiếng Việt | Giải thích bản chất & Ví dụ QA thực tế |
| :--- | :--- | :--- |
| **ISO/IEC 25059** | Mô hình chất lượng cho hệ thống AI | Tiêu chuẩn mở rộng ISO/IEC 25010, bổ sung các đặc tính riêng cho AI như *Functional Adaptability*, *Transparency*, *Controllability*, *Societal & Ethical Risk Mitigation*. |
| **Functional Correctness (AI)** | Độ đúng chức năng (dạng xác suất) | Với hệ thống AI, tiêu chí chấp nhận hiếm khi là 100% đúng mà được định nghĩa theo ngưỡng chỉ số (ví dụ: Precision ≥ 90%, Recall ≥ 85% trên tập kiểm thử đại diện). |
| **Robustness** | Độ bền vững | Khả năng hệ thống AI duy trì hiệu năng chấp nhận được khi gặp dữ liệu nhiễu, đầu vào bất thường, biên độ lệch nhẹ hoặc tấn công đối kháng (*adversarial noise*). |
| **Flexibility / Adaptability** | Tính linh hoạt / Khả năng thích nghi | Khả năng thích ứng với sự thay đổi của môi trường, miền dữ liệu hoặc yêu cầu mới mà không cần viết lại toàn bộ hệ thống. |
| **Autonomy** | Tính tự chủ | Mức độ hệ thống AI tự ra quyết định và hành động mà không cần con người can thiệp trực tiếp. Tính tự chủ càng cao, yêu cầu về cơ chế ngắt khẩn cấp (*human override / kill switch*) càng nghiêm ngặt. |
| **Evolution (Self-learning)** | Khả năng tiến hóa / Tự học | Khả năng hệ thống tự cập nhật hành vi theo thời gian từ dữ liệu mới trong môi trường vận hành. Đòi hỏi kiểm thử hồi quy liên tục (*continuous regression*). |
| **Algorithmic Bias** | Thiên lệch thuật toán | Sai lệch có hệ thống khiến mô hình đưa ra dự đoán bất lợi lặp đi lặp lại cho một nhóm người dùng cụ thể (ví dụ: mô hình duyệt hạn mức `Wallet ABC` thiên lệch theo độ tuổi hoặc vùng miền). |
| **Fairness** | Tính công bằng | Mức độ mô hình xử lý bình đẳng các nhóm nhạy cảm (*protected attributes*), được đo bằng các tiêu chí như *Demographic Parity* hoặc *Equalized Odds*. |
| **Transparency** | Tính minh bạch | Mức độ thông tin về dữ liệu huấn luyện, giới hạn mô hình, mục đích sử dụng và sự hiện diện của AI được công bố rõ ràng cho các bên liên quan. |
| **Explainability** | Khả năng giải thích | Khả năng giải thích *tại sao* AI đưa ra một quyết định cụ thể theo cách con người hiểu được (ví dụ: dùng SHAP/LIME chỉ ra 3 lý do giao dịch bị gắn cờ gian lận). |
| **Interpretability** | Khả năng diễn giải nội tại | Mức độ con người có thể quan sát trực tiếp cấu trúc bên trong của mô hình để hiểu mối quan hệ đầu vào – đầu ra (Decision Tree có interpretability cao hơn Deep Neural Network). |
| **Controllability** | Khả năng kiểm soát | Khả năng con người giám sát, can thiệp, ghi đè (*override*) hoặc dừng hệ thống AI an toàn khi phát hiện hành vi bất thường. |
| **Functional Safety** | An toàn chức năng | Đảm bảo hệ thống AI không gây nguy hại vật lý hoặc tài chính nghiêm trọng trong các lĩnh vực rủi ro cao (xe tự lái, y tế, giao dịch tài chính tự động). |
| **Side Effects** | Tác dụng phụ ngoài ý muốn | Hậu quả không mong đợi phát sinh khi AI tối ưu hàm mục tiêu quá cứng nhắc (*reward hacking*), ví dụ thuật toán gợi ý `MiniShop` chỉ đẩy sản phẩm giá rẻ làm giảm biên lợi nhuận toàn sàn. |
| **Human-in-the-Loop (HITL)** | Con người trong vòng lặp | Thiết kế vận hành bắt buộc có con người phê duyệt hoặc xác nhận trước khi quyết định rủi ro cao của AI được thực thi. |

---

## 3. Machine Learning & Chỉ số đánh giá (Machine Learning & Metrics)

| Thuật ngữ tiếng Anh | Thuật ngữ tiếng Việt | Giải thích bản chất & Ví dụ QA thực tế |
| :--- | :--- | :--- |
| **Supervised Learning** | Học có giám sát | Huấn luyện mô hình từ dữ liệu đã được gắn nhãn (*labeled data*) gồm hai bài toán chính: *Classification* (phân loại) và *Regression* (hồi quy). |
| **Unsupervised Learning** | Học không giám sát | Mô hình tự tìm cấu trúc ẩn từ dữ liệu không nhãn, gồm *Clustering* (phân cụm khách hàng `MiniShop`) và *Association / Anomaly Detection*. |
| **Reinforcement Learning (RL)** | Học tăng cường | Tác tử (*Agent*) học chính sách hành động (*Policy*) bằng cách tương tác với môi trường để tối đa hóa phần thưởng tích lũy (*Cumulative Reward*). |
| **Self-Supervised Learning** | Học tự giám sát | Kỹ thuật mô hình tự tạo nhãn giả từ chính dữ liệu thô (như che từ rồi đoán từ trong huấn luyện LLM). |
| **Transfer Learning** | Học chuyển giao | Tái sử dụng tri thức của mô hình đã huấn luyện sẵn (*pretrained model*) cho một bài toán liên quan mới nhằm tiết kiệm dữ liệu và chi phí tính toán. |
| **Fine-tuning** | Tinh chỉnh mô hình | Huấn luyện tiếp một mô hình nền tảng trên tập dữ liệu chuyên biệt của miền nghiệp vụ (ví dụ: tinh chỉnh mô hình phân loại ticket khiếu nại `MiniShop`). |
| **Overfitting** | Quá khớp | Mô hình học thuộc lòng cả nhiễu của tập huấn luyện (*training set*), đạt điểm rất cao khi train nhưng suy giảm mạnh trên dữ liệu mới (*test set*). |
| **Underfitting** | Chưa khớp | Mô hình quá đơn giản hoặc thiếu đặc trưng nên không nắm bắt được quy luật cơ bản ngay cả trên tập huấn luyện. |
| **Hyperparameter** | Siêu tham số | Tham số cấu hình *trước* khi huấn luyện (learning rate, batch size, số lớp ẩn, temperature của LLM), khác với trọng số (*parameters/weights*) do mô hình tự học. |
| **Training / Validation / Test Set** | Tập Huấn luyện / Thẩm định / Kiểm thử | Ba phân vùng dữ liệu độc lập: *Train* để học trọng số, *Validation* để tinh chỉnh siêu tham số và chọn mô hình, *Test* giữ kín tuyệt đối để đánh giá khách quan cuối cùng. |
| **k-Fold Cross-Validation** | Kiểm chứng chéo k phần | Chia dữ liệu thành `k` phần bằng nhau, lặp `k` lần dùng 1 phần làm validation và `k-1` phần để train, giúp đánh giá ổn định khi dữ liệu ít. |
| **Data Leakage** | Rò rỉ dữ liệu | Thông tin từ tập test hoặc tương lai vô tình lọt vào quá trình huấn luyện (ví dụ: chuẩn hóa toàn bộ dataset trước khi split), khiến chỉ số kiểm thử bị thổi phồng giả tạo. |
| **Confusion Matrix** | Ma trận nhầm lẫn | Bảng 2×2 (hoặc N×N) đối chiếu nhãn thực tế (*Actual*) và nhãn dự đoán (*Predicted*) gồm 4 ô: **TP**, **FP**, **TN**, **FN**. |
| **True Positive (TP) / False Positive (FP)** | Dương tính thật / Dương tính giả | **TP**: Dự đoán dương và thực tế dương. **FP (Type I Error)**: Báo động giả — ví dụ `Wallet ABC` khóa nhầm giao dịch hợp lệ của khách hàng. |
| **True Negative (TN) / False Negative (FN)** | Âm tính thật / Âm tính giả | **TN**: Dự đoán âm và thực tế âm. **FN (Type II Error)**: Bỏ lọt lỗi — ví dụ mô hình chống gian lận bỏ sót một giao dịch đánh cắp thẻ. |
| **Accuracy** | Độ chính xác tổng thể | `(TP + TN) / (TP + TN + FP + FN)`. **Cảnh báo thi ISTQB**: Dễ gây ngộ nhận nghiêm trọng trên tập dữ liệu mất cân bằng (*imbalanced dataset*). |
| **Precision** | Độ chuẩn xác | `TP / (TP + FP)`. Trong số các ca mô hình dự đoán là Positive, có bao nhiêu % thực sự đúng? Quan trọng khi chi phí **FP** cao (khóa nhầm tài khoản, lọc nhầm email quan trọng). |
| **Recall (Sensitivity / TPR)** | Độ phủ (Độ nhạy) | `TP / (TP + FN)`. Trong số các ca thực sự là Positive, mô hình phát hiện được bao nhiêu %? Quan trọng khi chi phí **FN** cao (bỏ lọt gian lận, bỏ sót bệnh lý nguy hiểm). |
| **Specificity (TNR)** | Độ đặc hiệu | `TN / (TN + FP)`. Tỷ lệ mô hình nhận diện đúng các trường hợp Negative thực sự. |
| **F1-Score** | Điểm F1 | Trung bình điều hòa (*harmonic mean*) của Precision và Recall: `2 × (Precision × Recall) / (Precision + Recall)`. Hữu ích khi cần cân bằng giữa FP và FN trên dữ liệu mất cân bằng. |
| **ROC-AUC** | Diện tích dưới đường cong ROC | Đánh giá khả năng phân tách hai lớp của bộ phân loại trên mọi ngưỡng phân loại (*threshold*); giá trị từ 0.5 (đoán ngẫu nhiên) đến 1.0 (hoàn hảo). |
| **MSE / RMSE / MAE / R²** | Các chỉ số bài toán Hồi quy | **MSE**: Trung bình bình phương sai số (phạt nặng outlier); **MAE**: Trung bình sai số tuyệt đối; **R²**: Tỷ lệ phương sai được mô hình giải thích. |
| **Neuron Coverage / MC/DC for NN** | Độ phủ nơ-ron | Các tiêu chí kiểm thử cấu trúc (*white-box*) cho mạng nơ-ron nhân tạo như *Neuron Coverage*, *Threshold Coverage*, *Sign-Change Coverage*, *Value-Change Coverage*. |

---

## 4. Kiểm thử Hệ thống AI, LLM & Red Teaming (AI/LLM Testing & Red Teaming)

| Thuật ngữ tiếng Anh | Thuật ngữ tiếng Việt | Giải thích bản chất & Ví dụ QA thực tế |
| :--- | :--- | :--- |
| **Test Oracle Problem** | Bài toán thiếu chuẩn đối chiếu | Khó khăn trong việc xác định chính xác kết quả mong đợi (*expected result*) cho hệ thống AI vì không gian đầu vào vô hạn và bản chất phi tất định. |
| **Pseudo-Oracle** | Chuẩn đối chiếu giả lập | Một hệ thống độc lập hoặc phiên bản mô hình khác được chạy song song trên cùng đầu vào để so sánh sai lệch (*Differential Testing*). |
| **Non-determinism** | Tính phi tất định | Cùng một đầu vào (đặc biệt với LLM có `temperature > 0`) có thể sinh ra nhiều câu trả lời khác nhau đều hợp lệ, đòi hỏi kiểm thử thống kê hoặc đánh giá theo ngữ nghĩa. |
| **Locked vs. Adaptive System** | Hệ thống khóa cứng vs. Tự thích nghi | **Locked**: Mô hình không thay đổi trọng số sau khi triển khai. **Adaptive (Self-learning)**: Mô hình tự học tiếp trên production, gây rủi ro trôi hành vi (*behavior drift*). |
| **Metamorphic Testing (MT)** | Kiểm thử biến đổi hình thái | Kiểm thử khi không có Test Oracle bằng cách biến đổi đầu vào theo một *Metamorphic Relation (MR)* và kiểm tra quan hệ đầu ra (ví dụ: đổi tên khách hàng trong đơn không được làm thay đổi điểm gian lận). |
| **Back-to-Back (Differential) Testing** | Kiểm thử đối chiếu song song | Chạy cùng bộ test trên hai phiên bản mô hình hoặc hai kiến trúc khác nhau (ví dụ: v1.2 vs v1.3 của `MiniShop SupportBot`) và phân tích mọi chênh lệch đáng kể. |
| **Adversarial Testing / Attack** | Kiểm thử đối kháng | Chủ đích tạo ra đầu vào biến dạng tinh vi (*adversarial examples*) đánh lừa mô hình dự đoán sai nhằm phát hiện lỗ hổng độ bền vững. |
| **Hallucination** | Ảo giác AI | Hiện tượng LLM tự bịa đặt thông tin, chính sách, đường dẫn hoặc trích dẫn không có thật nhưng trình bày với giọng điệu rất tự tin. |
| **Prompt Injection** | Tiêm câu lệnh (Prompt) | Tấn công chèn chỉ thị độc hại vào đầu vào người dùng (*Direct*) hoặc vào tài liệu RAG (*Indirect*) để chiếm quyền điều khiển hành vi LLM. |
| **Jailbreaking** | Vượt rào an toàn | Kỹ thuật viết prompt lách qua các lớp kiểm duyệt (*guardrails*) khiến LLM trả lời nội dung bị cấm hoặc tiết lộ System Prompt. |
| **Grounding & Faithfulness** | Tính bám sát ngữ cảnh | Mức độ câu trả lời của hệ thống RAG chỉ dựa trên các đoạn tài liệu đã truy xuất (*retrieved context*) mà không tự suy diễn ngoài nguồn. |
| **Context Recall / Precision (RAG)** | Độ phủ / Độ chuẩn ngữ cảnh RAG | Đánh giá riêng tầng **Retriever** trong RAG: tài liệu đúng có được tìm ra không (*Context Recall*) và tài liệu tìm được có ít nhiễu không (*Context Precision*). |
| **LLM-as-a-Judge** | Dùng LLM làm giám khảo | Sử dụng một mô hình ngôn ngữ mạnh kèm *rubric* chấm điểm rõ ràng để đánh giá tự động chất lượng câu trả lời của hệ thống LLM khác ở quy mô lớn (cần hiệu chuẩn với con người). |
| **AI Red Teaming** | Kiểm thử đội đỏ cho AI | Hoạt động mô phỏng kẻ tấn công có chủ đích và có hệ thống nhằm phát hiện lỗ hổng bảo mật, thiên lệch, nội dung độc hại và rò rỉ dữ liệu của hệ thống AI/LLM. |
| **Toxicity & PII Leakage** | Độc hại ngôn từ & Rò rỉ PII | Hai rủi ro an toàn cốt lõi cần kiểm thử trên GenAI: sinh nội dung xúc phạm/thù ghét và để lộ thông tin định danh cá nhân (*Personally Identifiable Information*). |
| **Combinatorial / Pairwise Testing** | Kiểm thử tổ hợp / Cặp đôi | Kỹ thuật giảm bùng nổ tổ hợp bằng cách đảm bảo mọi cặp giá trị đầu vào (ví dụ: loại người dùng × ngôn ngữ × loại thiết bị × ngưỡng tin cậy) đều xuất hiện ít nhất một lần. |

---

## 5. Kiểm thử Dữ liệu, Mô hình & MLOps (Data, Model & MLOps Testing)

| Thuật ngữ tiếng Anh | Thuật ngữ tiếng Việt | Giải thích bản chất & Ví dụ QA thực tế |
| :--- | :--- | :--- |
| **Data Quality Dimensions** | Các chiều chất lượng dữ liệu | Các tiêu chí cốt lõi để kiểm thử dữ liệu ML: *Completeness* (đầy đủ), *Accuracy* (chính xác), *Consistency* (nhất quán), *Timeliness* (kịp thời), *Uniqueness* (không trùng lặp), *Representativeness* (tính đại diện). |
| **Class Imbalance** | Mất cân bằng lớp | Một nhãn chiếm tỷ lệ áp đảo (ví dụ: 99.5% giao dịch bình thường, 0.5% gian lận trong `Wallet ABC`), khiến mô hình dễ dự đoán nghiêng về lớp đa số. |
| **Label Noise / Mislabeled Data** | Nhiễu nhãn / Gắn nhãn sai | Dữ liệu huấn luyện bị gán sai nhãn do lỗi con người hoặc quy trình tự động yếu, làm giới hạn trần hiệu năng (*ceiling*) của mô hình. |
| **Data Poisoning** | Đầu độc dữ liệu | Tấn công chèn dữ liệu xấu vào tập huấn luyện hoặc nguồn RAG để tạo cửa hậu (*backdoor*) hoặc làm suy giảm chất lượng mô hình. |
| **Data Drift (Covariate Shift)** | Trôi phân phối dữ liệu | Phân phối đặc trưng đầu vào trong môi trường production thay đổi so với lúc huấn luyện (ví dụ: hành vi mua sắm `MiniShop` thay đổi mạnh dịp lễ). |
| **Concept Drift** | Trôi khái niệm | Mối quan hệ bản chất giữa đầu vào `X` và nhãn mục tiêu `Y` thay đổi theo thời gian (ví dụ: thủ đoạn gian lận mới xuất hiện khiến quy luật cũ không còn đúng). |
| **Model Decay / Degradation** | Suy thoái mô hình | Hiện tượng hiệu năng mô hình giảm dần theo thời gian trên production do Data Drift hoặc Concept Drift nếu không được giám sát và tái huấn luyện. |
| **Shadow Deployment** | Triển khai chạy bóng | Chạy song song mô hình mới nhận bản sao lưu lượng thật nhưng **chưa trả kết quả về cho người dùng**, giúp QA so sánh hiệu năng an toàn trước khi bật thật. |
| **Canary Release** | Phát hành chim hoàng yến | Đẩy một tỷ lệ nhỏ lưu lượng thật (ví dụ 5%) qua mô hình mới, theo dõi chặt chỉ số lỗi/độ trễ trước khi mở rộng lên 100%. |
| **A/B Testing (Online)** | Thử nghiệm A/B trực tuyến | Chia ngẫu nhiên người dùng thành nhóm đối chứng (Mô hình A) và nhóm thử nghiệm (Mô hình B) để đo lường tác động kinh doanh thực tế (conversion rate, CSAT). |
| **MLOps / CI-CD-CT** | Vận hành ML (Tích hợp/Triển khai/Huấn luyện liên tục) | Quy trình tự động hóa vòng đời ML bổ sung thêm **CT (Continuous Training)** và **CM (Continuous Monitoring)** ngoài CI/CD phần mềm truyền thống. |
| **Model Registry & Data Lineage** | Kho quản lý mô hình & Truy vết dữ liệu | Hệ thống lưu trữ phiên bản mô hình gắn liền với mã nguồn, siêu tham số và nguồn gốc dữ liệu huấn luyện để đảm bảo khả năng tái lập (*reproducibility*) và kiểm toán. |
| **Feature Store** | Kho đặc trưng | Hệ thống quản lý tập trung các biến đặc trưng (*features*) đảm bảo tính nhất quán giữa lúc huấn luyện (*offline*) và lúc dự đoán thật (*online*), tránh *training-serving skew*. |
| **Training-Serving Skew** | Độ lệch Huấn luyện – Vận hành | Sai khác giữa cách tiền xử lý dữ liệu lúc huấn luyện và lúc chạy thật trên production (ví dụ: khác đơn vị tiền tệ hoặc xử lý giá trị `null`), gây tụt hiệu năng nghiêm trọng. |

---

## 6. Ứng dụng GenAI cho QA (GenAI for QA — Cầu nối CT-GenAI)

> [!TIP]
> Trong **ISTQB CT-AI v2.0**, mảng *"Using AI for Testing"* đã được tách và phát triển thành chứng chỉ chuyên biệt **ISTQB CT-GenAI (Testing with Generative AI)**. Nắm các thuật ngữ sau giúp bạn kết nối liền mạch từ Trụ cột 1 sang các Trụ cột thực chiến của kho tài liệu này.

| Thuật ngữ tiếng Anh | Thuật ngữ tiếng Việt | Giải thích bản chất & Ví dụ QA thực tế |
| :--- | :--- | :--- |
| **Prompt Engineering** | Kỹ thuật thiết kế câu lệnh | Thiết kế cấu trúc ngữ cảnh, vai trò, ràng buộc và định dạng đầu ra để điều khiển LLM tạo test case, test data hoặc phân tích lỗi chính xác. |
| **Zero-shot / Few-shot Prompting** | Gợi ý không ví dụ / Ít ví dụ | *Zero-shot*: Giao nhiệm vụ trực tiếp. *Few-shot*: Cung cấp 2–5 ví dụ mẫu (*input → expected output*) để khóa chặt định dạng và phong cách sinh test case. |
| **Chain-of-Thought (CoT)** | Chuỗi suy luận từng bước | Yêu cầu LLM phân tích từng bước logic (ví dụ: trích xuất điều kiện biên trước khi viết bảng quyết định) để giảm sai sót suy luận. |
| **Context Engineering** | Kỹ thuật quản trị ngữ cảnh | Thiết kế toàn bộ gói thông tin nạp vào AI Agent (PRD, schema API, quy ước dự án, lịch sử bug) thay vì chỉ tối ưu một câu prompt rời rạc. |
| **Self-Healing Locators** | Bộ định vị tự phục hồi | Cơ chế AI tự nhận diện phần tử UI khi `id` hoặc `CSS selector` thay đổi dựa trên thuộc tính ngữ nghĩa, vị trí và DOM lân cận. |
| **Visual AI Testing** | Kiểm thử giao diện bằng AI | Sử dụng thị giác máy tính so sánh bố cục màn hình theo nhận thức con người thay vì so từng pixel cứng nhắc (*pixel-by-pixel*), giảm báo động giả. |
| **Predictive Test Selection** | Chọn lọc test dự đoán | Dùng ML phân tích lịch sử commit và lỗi để chỉ chạy tập con test có xác suất phát hiện hồi quy cao nhất trong pipeline CI. |
| **AI Coding / QA Agent** | Tác tử AI cho lập trình & QA | Hệ thống agent kết nối trực tiếp công cụ (MCP, trình duyệt, terminal, kho mã) để tự khám phá ứng dụng, sinh mã kiểm thử và phân tích nguyên nhân gốc (*root cause*). |

---

> [!IMPORTANT]
> **Mẹo ôn thi nhanh**: Hãy đọc lại 3 nhóm thuật ngữ hay ra câu hỏi phân biệt nhất trong đề CT-AI v2.0:
> 1. *Explainability* vs. *Interpretability* vs. *Transparency*
> 2. *Precision* vs. *Recall* vs. *Specificity* vs. *Accuracy*
> 3. *Data Drift* vs. *Concept Drift* vs. *Data Leakage* vs. *Training-Serving Skew*

---

[← Quay về Trang chủ Khóa học CT-AI v2.0](./README.md) | [Chương 1: Giới thiệu về AI →](./01-chuong-1-gioi-thieu-ve-ai.md)
