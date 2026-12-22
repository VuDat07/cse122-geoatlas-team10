# Kế hoạch Trello — BTL-10: GeoAtlas (Nhóm 3 sinh viên)

- **Học phần:** Phát triển ứng dụng Web cơ bản (CSE122)
- **Đề tài:** GeoAtlas – Hệ thống hỗ trợ giảng dạy và học tập môn Địa lý
- **Nhóm thực hiện:** 3 sinh viên (`SV1`, `SV2`, `SV3`)

---

## 1. Cấu trúc Board Trello & Quy ước

- **Tên Board:** `CSE122 - BTL-10 GeoAtlas (Nhóm 3 SV)`
- **5 Cột (Lists):**
  1. `TỒN ĐỌNG (Backlog)`
  2. `CẦN LÀM (To Do)`
  3. `ĐANG LÀM (In Progress)`
  4. `CHỜ DUYỆT (Review / PR)`
  5. `HOÀN THÀNH (Done)`
- **Nhãn (Labels):**
  - `SV1 - Khách & Học sinh` (Xanh dương)
  - `SV2 - Giáo viên` (Xanh lá)
  - `SV3 - Admin & Tích hợp` (Tím)
  - `Figma / Canva` (Cam)
  - `HTML/CSS/JS` (Vàng)
  - `Mock API` (Hồng)
  - `OBS & Docs` (Xám)
  - `MVP Bắt buộc` (Đỏ)

### Mẫu thông tin bắt buộc trên mỗi Card
- **Tiêu đề:** `[TASK-XX] Tên công việc`
- **Mô tả Card:**
  - Màn hình / Tệp liên quan
  - Người phụ trách & người review chéo
  - Nhánh Git (`feature/...`) — Commit theo chuẩn `feat:`, `fix:`, `style:`, `refactor:`, `docs:`
  - Link PR / Commit
  - Link Video OBS (`SVx-xx-<tên-màn-hình>.mp4`)
- **Checklist (Definition of Done cho mỗi màn hình):**
  - [ ] Mockup Figma/Canva (desktop + responsive + trạng thái tải/rỗng/lỗi)
  - [ ] HTML ngữ nghĩa + điều hướng nhất quán
  - [ ] CSS hoàn chỉnh + Responsive
  - [ ] Tương tác JS + kiểm tra hợp lệ biểu mẫu (validation)
  - [ ] Kết nối dữ liệu mock API (`db.json` / `LocalStorage`)
  - [ ] Đẩy PR, được review & merge vào `dev`
  - [ ] Quay Video OBS giảng giải (khuôn mặt + giọng nói, mở Figma + code, sửa nhanh tại chỗ & commit)

---

## 2. Phân công 3 thành viên

| Thành viên | Vai trò & Màn hình phụ trách chính | Trách nhiệm chéo bắt buộc |
| :--- | :--- | :--- |
| **SV1** | **Khách (3):** `index.html`, `visitor-preview.html`, `register.html`<br>**Học sinh (5):** `student-dashboard.html`, `student-map.html`, `student-layers.html`, `student-quiz.html`, `student-submission.html` | Một phần màn hình dùng chung, kiểm tra **Responsive** toàn dự án |
| **SV2** | **Giáo viên (5):** `teacher-dashboard.html`, `teacher-region-manage.html`, `teacher-map-build.html`, `teacher-lesson-build.html`, `teacher-assignment.html` | **JavaScript / Dữ liệu / Mock API** (`db.json`, `js/api.js`), **Review PR** |
| **SV3** | **Quản trị viên (3):** `admin-dashboard.html`, `admin-user-management.html`, `admin-config.html`<br>**Dùng chung:** `login.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html` | **Hệ thống thiết kế / Điều hướng / Accessibility**, nhất quán toàn dự án & **Phát hành (`dev` → `main`)** |

---

## 3. Danh sách Task theo 4 Giai đoạn

### Giai đoạn 1 (Tuần 1): Khởi tạo, Thiết kế & Mock Data
- **TASK-01 (`SV3`):** Khởi tạo repo `cse122-geoatlas-teamXX`, nhánh `main`/`dev`, cấu trúc thư mục (`README.md`, `docs/`, `design/`, `pages/`, `assets/`, `css/`, `js/`, `db.json`).
- **TASK-02 (`SV3` + cả nhóm):** Thiết kế Design System, sơ đồ trang, user flow và bảng kiểm kê màn hình (`docs/screen-list.md`, `design/figma-link.txt`).
- **TASK-03 (`SV1`, `SV2`, `SV3`):** Thiết kế Mockup Figma/Canva cho 16 màn hình bắt buộc + bản Responsive + trạng thái tải/rỗng/lỗi.
- **TASK-04 (`SV2`):** Xây dựng `db.json` (10 entities: `users`, `regions`, `places`, `mapLayers`, `layerData`, `lessons`, `quizQuestions`, `quizResults`, `assignments`, `submissions`, mỗi entity 5–8 bản ghi Địa lý THPT) và `js/api.js`.

### Giai đoạn 2 (Tuần 2): Giao diện nền tảng + Luồng Khách & Học sinh
- **TASK-05 (`SV3`):** CSS dùng chung (`css/style.css`, `css/responsive.css`), hệ thống điều hướng và các màn hình dùng chung (`login.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html`).
- **TASK-06 (`SV1`):** Luồng Khách — `index.html`, `visitor-preview.html`, `register.html` (validation form đăng ký).
- **TASK-07 (`SV1`):** Dashboard Học sinh & Nộp bài — `student-dashboard.html`, `student-submission.html`.
- **TASK-08 (`SV1`):** [Điểm nhấn 1 & 2] Bản đồ tương tác (`student-map.html`) & Lớp chồng thông tin (`student-layers.html`).
- **TASK-09 (`SV1`):** [Điểm nhấn 3] Quiz ôn tập có hình ảnh (`student-quiz.html`).

### Giai đoạn 3 (Tuần 3): Luồng Giáo viên & Quản trị viên (CRUD đầy đủ)
- **TASK-10 (`SV2`):** Dashboard GV & Quản lý vùng/địa danh — `teacher-dashboard.html`, `teacher-region-manage.html`.
- **TASK-11 (`SV2`):** Dựng bản đồ/lớp chồng & Soạn bài học — `teacher-map-build.html`, `teacher-lesson-build.html`.
- **TASK-12 (`SV2`):** Giao bài & Chấm bài — `teacher-assignment.html`.
- **TASK-13 (`SV3`):** Phân hệ Quản trị viên — `admin-dashboard.html`, `admin-user-management.html`, `admin-config.html`.

### Giai đoạn 4 (Tuần 4): Tích hợp, Kiểm thử, Video OBS & Hồ sơ bảo vệ
- **TASK-14 (`SV1` + `SV3`):** Kiểm thử chéo E2E, Responsive (Desktop/Tablet/Mobile) và mọi trạng thái (Đang tải, Rỗng, Thành công, Lỗi, Vô hiệu hóa).
- **TASK-15 (Tùy chọn nâng cao):** Tích hợp AI mô phỏng (AI-1 Gợi ý lớp bản đồ, AI-2 Tóm tắt vùng, AI-3 Sinh câu hỏi quiz) kèm luồng `Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save`.
- **TASK-16 (`SV1`, `SV2`, `SV3`):** Quay Video OBS giảng giải từng màn hình theo đúng quy tắc đặt tên (`SV1-01-student-map.mp4`, `SV2-01-teacher-map-build.mp4`, `SV3-01-admin-user-management.mp4`...).
- **TASK-17 (`SV3` tổng hợp, cả nhóm đóng góp):** Hoàn thiện `README.md`, `docs/project-proposal.md`, `docs/team-assignment.md`, `docs/ai-usage-report.md`, merge `dev` → `main` và diễn tập bảo vệ.
