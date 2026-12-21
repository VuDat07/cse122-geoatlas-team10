# Hồ sơ TASK-02 — Phần của Lợi (SV1: Khách & Học sinh)

> Tài liệu này giúp **Lợi (SV1)** hoàn thành đúng phần việc của mình trong `TASK-02` theo Barem CSE122 V2, trước khi chuyển sang `TASK-03` (vẽ Figma) và viết code.

---

## 1. Phạm vi Lợi (SV1) chịu trách nhiệm
1. **8 màn hình dọc (Vertical Slice):**
   - **Khách (3):** `pages/index.html`, `pages/visitor-preview.html`, `pages/register.html`
   - **Học sinh (5):** `pages/student-dashboard.html`, `pages/student-map.html`, `pages/student-layers.html`, `pages/student-quiz.html`, `pages/student-submission.html`
2. **Trục chéo 1 (Cross-Responsibility):**
   - Hệ thống thiết kế (**Design System / CSS Variables** tông xanh lá cây)
   - Điều hướng chung (**Navigation / Role Switcher**)
   - Khả năng tiếp cận (**Accessibility — A11y**)

---

## 2. User Flow phần của Lợi (Khách → Học sinh)

```mermaid
flowchart LR
    V1["index.html<br/>Trang chủ Khách"] --> V2["visitor-preview.html<br/>Xem thử bản đồ mẫu"]
    V1 --> V3["register.html<br/>Đăng ký (Validation)"]
    V3 --> Login["login.html<br/>(Đạt - SV3)"]
    Login -->|Vai trò Học sinh| S1["student-dashboard.html<br/>Tiến độ & Điểm số"]
    S1 --> S2["student-map.html<br/>Bản đồ tương tác + AI-2"]
    S1 --> S3["student-layers.html<br/>Lớp chồng + AI-1"]
    S1 --> S4["student-quiz.html<br/>Quiz có hình ảnh"]
    S1 --> S5["student-submission.html<br/>Nộp bài & Xem phản hồi"]
```

---

## 3. Thực thể dữ liệu & Trạng thái liên quan đến 8 màn hình của Lợi

| Thực thể (`db.json`) | Thao tác ở màn hình của Lợi | Trạng thái cần thể hiện |
| :--- | :--- | :--- |
| `users` | `register.html` (C), `student-dashboard.html` (R) | Form validation, Disabled khi submit, Success/Error |
| `regions`, `places`, `lessons` | `visitor-preview.html` (R), `student-map.html` (R) | Loading, Empty (lọc không ra địa danh), Error |
| `mapLayers`, `layerData` | `student-layers.html` (R) | Bật/tắt nhiều lớp đồng thời, Empty, Error |
| `quizQuestions`, `quizResults` | `student-quiz.html` (R/C) | Đang làm, Hoàn thành (Completed), Giải thích đáp án |
| `assignments`, `submissions` | `student-submission.html` (R/C) | Pending (Chờ chấm), Completed (Đã chấm), Rejected (Quá hạn) |

---

## 4. Checklist Figma cho Lợi (chuyển tiếp sang TASK-03)
Khi vào Figma dựng 8 màn hình của mình, Lợi cần đảm bảo:
- [ ] Dùng đúng bảng màu **Xanh lá cây** trong `docs/design-system.md` (`#15803D`, `#16A34A`, `#059669`, `#F4FAF6`).
- [ ] Mỗi màn hình có bản **Desktop (1280px/1440px)** và **Mobile (375px)** (thu gọn sidebar thành Hamburger/Drawer).
- [ ] Thể hiện đủ trạng thái **Loading (Skeleton)**, **Empty State (có nút CTA)** và **Error State (có nút Thử lại)**.
- [ ] Trên `student-map.html` và `student-layers.html` có khối **AI UX 6 bước** (`Input → Processing → Output → Explainability → Control → Save`) + 1 trạng thái **AI Uncertainty/Failure** (nếu nhóm làm phần AI).
