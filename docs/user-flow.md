# Sơ đồ trang & Hành trình người dùng (User Flow) — GeoAtlas

## 1. Sơ đồ điều hướng tổng thể (Site Map)

```mermaid
flowchart TD
    Home["index.html (Trang chủ Khách)"] --> Preview["visitor-preview.html (Bản đồ mẫu)"]
    Home --> Register["register.html (Đăng ký)"]
    Home --> Login["login.html (Đăng nhập)"]

    Login -->|Vai trò Học sinh| SDash["student-dashboard.html"]
    Login -->|Vai trò Giáo viên| TDash["teacher-dashboard.html"]
    Login -->|Vai trò Admin| ADash["admin-dashboard.html"]

    SDash --> SMap["student-map.html (Bản đồ tương tác)"]
    SDash --> SLayers["student-layers.html (Lớp chồng)"]
    SDash --> SQuiz["student-quiz.html (Quiz ôn tập)"]
    SDash --> SSub["student-submission.html (Nộp bài)"]

    TDash --> TRegion["teacher-region-manage.html (Vùng/Địa danh)"]
    TDash --> TMap["teacher-map-build.html (Dựng bản đồ/Lớp)"]
    TDash --> TLesson["teacher-lesson-build.html (Soạn bài học)"]
    TDash --> TAssign["teacher-assignment.html (Giao & Chấm bài)"]

    ADash --> AUsers["admin-user-management.html (Quản lý tài khoản)"]
    ADash --> AConfig["admin-config.html (Cấu hình vùng/lớp)"]
```

## 2. Hành trình nghiệp vụ chính (End-to-End Flow)

1. **Khách:** Vào `index.html` → xem thử `visitor-preview.html` → đăng ký ở `register.html` → đăng nhập ở `login.html`.
2. **Giáo viên (chuẩn bị học liệu):** Tạo vùng & địa danh (`teacher-region-manage.html`) → định nghĩa lớp bản đồ khí hậu/địa hình (`teacher-map-build.html`) → soạn bài học gắn bản đồ (`teacher-lesson-build.html`) → giao bài tập (`teacher-assignment.html`).
3. **Học sinh (học & kiểm tra):** Xem tiến độ (`student-dashboard.html`) → khám phá bản đồ & bài học (`student-map.html`) → bật/tắt lớp chồng để so sánh (`student-layers.html`) → làm quiz có hình (`student-quiz.html`) → nộp bài (`student-submission.html`).
4. **Giáo viên (chấm bài):** Mở `teacher-assignment.html` → xem bài nộp → chấm điểm & nhập phản hồi → học sinh thấy kết quả tại `student-submission.html`.
5. **Quản trị viên:** Theo dõi tổng quan (`admin-dashboard.html`) → cấp/khóa tài khoản (`admin-user-management.html`) → chuẩn hóa danh mục vùng & loại lớp (`admin-config.html`).
