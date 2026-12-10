# AI-Testing — ISTQB CT-AI v2.0, QA Agent Kit, Practical AI Playbook & E2E Demo

> **Testing AI systems rigorously — and using AI to test software without falling for false greens.**  
> Một kho tài liệu, bộ kỹ năng đa agent, sổ tay thực chiến (OpenAI Codex, Claude Code, Google Antigravity) và dự án demo chạy thực tế từ đầu đến cuối dành cho **QA Engineer**.

[![Verify & Test](https://github.com/anhdang28/AI-testing/actions/workflows/verify.yml/badge.svg)](https://github.com/anhdang28/AI-testing/actions/workflows/verify.yml)
![ISTQB CT-AI v2.0](https://img.shields.io/badge/ISTQB-CT--AI_v2.0_%2B_CT--GenAI_v1.1-2563EB)
![Agents & Skills](https://img.shields.io/badge/QA_Agent_Kit-5_Core_Agents_%7C_12_Skills_%7C_4_Stages-7C3AED)
![AI Tools](https://img.shields.io/badge/Playbook-Codex_%7C_Claude_Code_%7C_Antigravity-0EA5E9)
![Node.js 24+](https://img.shields.io/badge/E2E_Demo-Node.js_24%2B_%26_SQLite-2EAD33)

---

## Kiến trúc tổng thể 4 trụ cột

```mermaid
flowchart TB
    ROOT["AI-testing Flagship Repository"]
    P1["01. ISTQB CT-AI v2.0 Course\n7 Chapters + Glossary + 2 Mock Exams"]
    P2["02. QA Skills & Multi-Agent Kit\n5 Core Agents + 12 Skills + 4 Stages + qa-gate.mjs"]
    P3["03. Practical AI for QA Playbook\nCodex + Claude Code + Antigravity"]
    P4["04. End-to-End Runnable Demo\nMiniShop API + SQLite + CT-AI Guardrails"]

    ROOT --> P1
    ROOT --> P2
    ROOT --> P3
    ROOT --> P4

    P1 -. "Lý thuyết kiểm thử AI/ML/LLM" .-> P4
    P2 -. "Đóng gói quy trình & phân tách vai trò" .-> P4
    P3 -. "Chiến lược MCP, /compact, PR Review, Model Tier" .-> P4
```

| # | Thư mục | Trọng tâm & Giá trị cốt lõi | Đối tượng phù hợp |
| :-: | --- | --- | --- |
| **1** | **[01-istqb-ct-ai-course](./01-istqb-ct-ai-course/README.md)** | Giáo trình tự học chuẩn **ISTQB CT-AI v2.0** (7 chương, ISO/IEC 25059, ML Metrics K3, LLM/RAG Red Teaming, Input Data/Model/MLOps Testing), từ điển song ngữ, cheatsheet & **2 đề thi thử chuẩn 40 câu / 44 điểm** | QA ôn thi chứng chỉ ISTQB CT-AI v2.0 và làm kiểm thử sản phẩm có tính năng AI/ML/LLM |
| **2** | **[02-qa-skills-and-agents](./02-qa-skills-and-agents/README.md)** | Đóng gói kinh nghiệm QA thực chiến thành **5 Core Agents** (`qa-chief` tầng Heavy, `qa-executor` chạy song song, `qa-reviewer-debugger`, `qa-verifier` độc lập, `qa-reporter`), **4 Chặng gọn** (*Fast-Track* 3 bước / *Full* 4 chặng), **12 Skills** (gồm **`ai-system-testing`** chuẩn CT-AI v2.0 & **`bug-reporting`** xuất HTML chuẩn ISTQB có cổng xác nhận chống bug giả), xuất Test Cases `.md` + `.csv` cho Excel/Sheets và CLI kiểm soát thật **`qa-gate.mjs` (15 tests)** dùng chung cho Claude Code / Codex / Antigravity | QA Lead, SDET muốn chuẩn hoá AI thành đội ngũ gọn, thực chiến, bám đủ CTFL + CT-GenAI + CT-AI v2.0 |
| **3** | **[03-ai-for-qa-playbook](./03-ai-for-qa-playbook/README.md)** | Sổ tay ứng dụng AI thực chiến so sánh trực diện **OpenAI Codex**, **Claude Code** và **Google Antigravity**: Shift-Left, Test Plan/Case, MCP Connectors (Docs, Mail, Jira, Read-Only DB), API/DB/Regression, PR Review code Dev, CI/CD, `/compact`, Living Knowledge Base, Multi-Agent, tiết kiệm token & chọn Model theo tác vụ | Mọi QA muốn biến AI từ chatbot hỏi đáp thành quy trình kiểm thử chuyên nghiệp, an toàn và tiết kiệm chi phí |
| **4** | **[04-end-to-end-demo-project](./04-end-to-end-demo-project/README.md)** | Dự án mẫu **MiniShop Order, Tiered Coupon & AI Support Guardrail** chạy thật bằng thư viện chuẩn Node.js 24+ (`node:http`, `node:sqlite`, `node:test`) kèm trọn bộ **hồ sơ 7 chặng AI QA** từ Ticket Intake, Shift-Left, Test Plan, Manual Cases, PR Review săn bug/test xanh giả, chạy test tự động, Independent Verifier tới Final Report & Debrief | Người đọc muốn xem AI áp dụng thật từ dòng yêu cầu đầu tiên tới báo cáo release cuối cùng |

---

## Triết lý Quality Engineering trong thời đại AI

> [!IMPORTANT]
> **AI tăng tốc việc phân tích và tạo nháp — nhưng KHÔNG bao giờ thay thế tư duy phản biện, oracle độc lập và quyền quyết định cuối cùng của QA.**

1. **Tách biệt rạch ròi "Testing AI" và "Testing with AI":**  
   Bám sát cấu trúc mới nhất của ISTQB: **CT-AI v2.0** tập trung kiểm thử hệ thống AI/ML/LLM (xác suất, bias, drift, red teaming), còn **CT-GenAI v1.1** tập trung dùng GenAI hỗ trợ quy trình kiểm thử.
2. **Độc lập xác minh (Separation of Duties):**  
   Agent viết test hoặc chạy test **không bao giờ** tự đóng vai Verifier ký duyệt kết quả của chính mình. `SELF_REVIEW` không bao giờ được gọi là `INDEPENDENT_VERIFIED`.
3. **Không tin `200 OK` và săn "Xanh giả" (False Greens):**  
   Mọi ca kiểm thử quan trọng đều cần **Independent Oracle** (đối chiếu tồn kho, số đơn hàng, ledger DB, kiểm thử 2 lượt đối kháng để tìm phản ví dụ).
4. **Đo lường độ phủ trung thực (`D/N`, `A/N`, `V/N`, `VA/A`):**  
   Tách bạch rõ *Designed*, *Automated*, *Verified* và *Verified-by-Automation* trên cùng mẫu số yêu cầu đã chốt — không bao giờ lấy số dòng AI sinh ra làm KPI của QA.
5. **Bộ nhớ sống có hạn sử dụng (Living Knowledge Base):**  
   Tách rời **Kit dùng chung** và **Project Workspace**; mọi sự kiện ghi vào `KNOWLEDGE.md` bắt buộc có `source`, `reverify` và `expiry` để AI ngày càng chính xác hơn thay vì lặp lại kiến thức lỗi thời.

---

## Chạy kiểm chứng nhanh (Quickstart)

Yêu cầu: **Node.js 24+** (không cần cài thêm gói npm bên ngoài).

```bash
# 1. Kiểm tra toàn bộ liên kết Markdown, Mermaid, JSON, YAML frontmatter và bộ lọc an toàn dữ liệu
npm run verify

# 2. Chạy bộ kiểm soát QA Agent Kit (routing, separation of duties, coverage, expiry & CSV export)
npm run test:kit

# 3. Chạy toàn bộ bộ test tự động của dự án Demo (API + SQLite Oracle + UI Contract + CT-AI Guardrails)
npm run test:demo

# 4. Hoặc chạy tất cả trong một lệnh
npm test
```

Muốn khởi chạy server demo để tự trải nghiệm giao diện Checkout & API:

```bash
cd 04-end-to-end-demo-project
npm start
# Mở http://127.0.0.1:3000
```

---

## Lộ trình đọc gợi ý theo mục tiêu

| Mục tiêu của bạn | Bắt đầu từ đâu |
| --- | --- |
| **Ôn thi chứng chỉ ISTQB CT-AI v2.0** | [01-istqb-ct-ai-course/README.md](./01-istqb-ct-ai-course/README.md) → Học 7 chương → [Cheatsheet](./01-istqb-ct-ai-course/08-on-thi-va-de-mau/cheatsheet-ct-ai-v2.md) → Làm 2 Mock Exams |
| **Áp dụng AI ngay vào công việc QA hằng ngày** | [03-ai-for-qa-playbook/README.md](./03-ai-for-qa-playbook/README.md) → Chọn chương Shift-Left, MCP, PR Review hoặc `/compact` & Model Selection |
| **Thiết lập hệ thống Skills & Multi-Agent cho team** | [02-qa-skills-and-agents/README.md](./02-qa-skills-and-agents/README.md) → Đọc [RULES.md](./02-qa-skills-and-agents/RULES.md) → Copy `workspace-template/` ra ngoài repo |
| **Xem ví dụ thực tế chạy được từ A đến Z** | [04-end-to-end-demo-project/README.md](./04-end-to-end-demo-project/README.md) → Chạy `npm test` → Đọc lần lượt `ai-workflow/01` đến `07` |

---

## Tuyên bố về dữ liệu & tính bảo mật

> [!NOTE]
> Toàn bộ tài liệu, bài học kinh nghiệm, bộ kỹ năng và dự án demo trong repository công khai này sử dụng hoàn toàn **miền dữ liệu mô phỏng (`MiniShop ↔ Wallet ABC`)** để minh hoạ quy trình và tư duy kiểm thử. Không chứa bất kỳ mã nguồn, thông tin dự án thật, dữ liệu khách hàng hay thông tin xác thực nội bộ nào.
