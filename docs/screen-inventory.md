# Bảng kiểm kê màn hình (`docs/screen-inventory.md`) — GeoAtlas (BTL-10)

> **Chuẩn Barem CSE122 V2 (Mục 1.2):** Đầy đủ **12 cột** (`Role | User Goal | User Task | Screen | File | CRUD | States | AI | Assignee | Task ID | Branch | OBS`).  
> Tài liệu này ghi đầy đủ **phần của Lợi (SV1)** gồm **8 màn hình (Khách + Học sinh)** và **Trục chéo 1**; phần của Quyền (SV2) và Đạt (SV3) được đánh dấu để từng thành viên tự hoàn thiện đúng quy định không làm hộ.

---

## 1. Bảng kiểm kê phần của Lợi (SV1) — 8 màn hình (Khách & Học sinh)

| Role | User Goal | User Task | Screen | File | CRUD | States | AI | Assignee | Task ID | Branch | OBS |
| :--- | :--- | :--- | :--- | :--- | :-: | :--- | :--- | :---: | :---: | :--- | :--- |
| Khách | Tìm hiểu khóa học Địa lý THPT | Xem giới thiệu GeoAtlas, các vùng nổi bật, điều hướng dùng thử | Trang chủ Khách | `pages/index.html` | R | Normal, Loading, Empty, Error | — | **Lợi (SV1)** | `TASK-06` | `feature/visitor-pages` | `SV1-01-index.mp4` |
| Khách | Trải nghiệm thử học liệu trước khi đăng ký | Xem thử bản đồ mẫu công khai, click địa danh xem thông tin cơ bản | Preview bản đồ mẫu | `pages/visitor-preview.html` | R | Normal, Loading, Empty, Error | — | **Lợi (SV1)** | `TASK-06` | `feature/visitor-pages` | `SV1-02-visitor-preview.mp4` |
| Khách | Tạo tài khoản để học tập | Nhập thông tin, chọn vai trò (HS/GV), kiểm tra hợp lệ và đăng ký | Đăng ký | `pages/register.html` | C | Normal, Loading, Success, Error, Disabled | — | **Lợi (SV1)** | `TASK-06` | `feature/visitor-pages` | `SV1-03-register.mp4` |
| Học sinh | Nắm bắt tiến độ học tập cá nhân | Xem số vùng đã học, điểm quiz trung bình, bài tập sắp đến hạn | Dashboard Học sinh | `pages/student-dashboard.html` | R | Normal, Loading, Empty, Error | — | **Lợi (SV1)** | `TASK-07` | `feature/student-dashboard-submit` | `SV1-04-student-dashboard.mp4` |
| Học sinh | Khám phá bản đồ địa lý trực quan | Duyệt bản đồ SVG/Canvas, lọc theo vùng, click địa danh xem chi tiết & bài học liên kết | Bản đồ tương tác | `pages/student-map.html` | R | Normal, Loading, Empty, Error | **AI-2** Tóm tắt đặc điểm vùng (6 bước + Failure UX) | **Lợi (SV1)** | `TASK-08` | `feature/student-map-layers` | `SV1-05-student-map.mp4` |
| Học sinh | Hiểu mối quan hệ giữa các yếu tố địa lý | Bật/tắt các lớp chồng (Khí hậu, Địa hình, Dân cư, Kinh tế) trên cùng bản đồ | Lớp chồng thông tin | `pages/student-layers.html` | R | Normal, Loading, Empty, Error | **AI-1** Gợi ý lớp bản đồ liên quan (6 bước + Failure UX) | **Lợi (SV1)** | `TASK-08` | `feature/student-map-layers` | `SV1-06-student-layers.mp4` |
| Học sinh | Tự ôn tập và kiểm tra kiến thức vùng/bản đồ | Làm câu hỏi trắc nghiệm có hình ảnh, xem chấm điểm, giải thích & liên hệ vùng | Quiz ôn tập | `pages/student-quiz.html` | C/R | Normal, Loading, Empty, Success, Error, Completed | — | **Lợi (SV1)** | `TASK-09` | `feature/student-quiz` | `SV1-07-student-quiz.mp4` |
| Học sinh | Hoàn thành bài tập được giáo viên giao | Xem đề bài, làm bài, nộp bài và xem điểm + phản hồi từ giáo viên | Nộp bài tập | `pages/student-submission.html` | C/R | Normal, Loading, Empty, Pending, Completed, Rejected, Error | — | **Lợi (SV1)** | `TASK-07` | `feature/student-dashboard-submit` | `SV1-08-student-submission.mp4` |

---

## 2. Khung kiểm kê của các thành viên còn lại (tự điền)

| Role | Số màn hình dự kiến | Tệp chính | Assignee | Task ID |
| :--- | :---: | :--- | :---: | :---: |
| Giáo viên | 5 màn hình | `teacher-dashboard.html`, `teacher-region-manage.html`, `teacher-map-build.html`, `teacher-lesson-build.html`, `teacher-assignment.html` | **Quyền (SV2)** | `TASK-10`, `TASK-11`, `TASK-12` |
| Quản trị viên + Dùng chung | 3 Admin + Dùng chung | `admin-dashboard.html`, `admin-user-management.html`, `admin-config.html`, `login.html`, `profile.html`, `notifications.html`, `403.html`, `404.html`... | **Đạt (SV3)** | `TASK-05`, `TASK-13` |

---

## 3. Trách nhiệm chéo của Lợi (SV1 — Trục chéo 1 theo Barem)
Theo Quy chế Barem V2 (Mục I.1 — Nguyên tắc số 3):
- **Hệ thống thiết kế (Design System / CSS Variables):** Quản lý bộ biến `:root` trong `css/style.css` theo tông màu **Xanh lá cây** (`#15803D`, `#16A34A`, `#059669`, `#F4FAF6`).
- **Điều hướng chung (Navigation / Role Switcher):** Đảm bảo thanh điều hướng, Breadcrumb và nút chuyển đổi vai trò hoạt động nhất quán trên tất cả màn hình, không có link chết (404).
- **Khả năng tiếp cận (Accessibility — A11y):** Kiểm tra `alt` cho mọi `<img>`, `<label for="...">` cho 100% ô nhập, `:focus-visible` rõ nét khi bấm `Tab`, phím `Esc` đóng Modal/Drawer, độ tương phản chữ/nền `>= 4.5:1`.
