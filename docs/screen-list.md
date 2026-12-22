# Bảng kiểm kê màn hình bắt buộc — GeoAtlas (BTL-10)

> **Nguyên tắc phạm vi:** ĐỘ ĐẦY ĐỦ CỦA NGHIỆP VỤ > SỐ LƯỢNG GIAO DIỆN. Mỗi màn hình hoàn thành cần đủ: Mockup Figma/Canva → HTML ngữ nghĩa → CSS + Responsive → JS tương tác & validation → Mock API → Trạng thái (Tải/Rỗng/Lỗi) → PR review & merge `dev` → Video OBS giảng giải.

## 1. Danh sách 16 màn hình bắt buộc theo vai trò

| # | Vai trò | Màn hình | Tệp | CRUD | Chức năng chính | Phụ trách |
| :-: | :--- | :--- | :--- | :-: | :--- | :---: |
| 1 | Khách | Trang chủ Khách | `pages/index.html` | R | Giới thiệu khóa Địa lý, vùng nổi bật | **Lợi (SV1)** |
| 2 | Khách | Preview bản đồ mẫu | `pages/visitor-preview.html` | R | Xem thử bản đồ mẫu công khai | **Lợi (SV1)** |
| 3 | Khách | Đăng ký | `pages/register.html` | C | Tạo tài khoản học sinh/giáo viên (validation) | **Lợi (SV1)** |
| 4 | Học sinh | Dashboard Học sinh | `pages/student-dashboard.html` | R | Theo dõi vùng đã học, điểm quiz, tiến độ | **Lợi (SV1)** |
| 5 | Học sinh | Bản đồ tương tác | `pages/student-map.html` | R | Duyệt bản đồ, click địa danh xem chi tiết, bài học liên kết | **Lợi (SV1)** |
| 6 | Học sinh | Lớp chồng thông tin | `pages/student-layers.html` | R | Bật/tắt lớp khí hậu, địa hình, dân cư, kinh tế | **Lợi (SV1)** |
| 7 | Học sinh | Quiz ôn tập | `pages/student-quiz.html` | C/R | Trắc nghiệm có hình ảnh, chấm điểm, xem giải thích | **Lợi (SV1)** |
| 8 | Học sinh | Nộp bài | `pages/student-submission.html` | C/R | Làm bài tập, nộp bài, xem điểm & phản hồi GV | **Lợi (SV1)** |
| 9 | Giáo viên | Dashboard GV | `pages/teacher-dashboard.html` | R | Tổng quan lớp, điểm số, hoạt động | **Quyền (SV2)** |
| 10 | Giáo viên | Quản lý vùng/địa danh | `pages/teacher-region-manage.html` | C/R/U/D | Nhập vùng, địa danh, tọa độ, đặc điểm | **Quyền (SV2)** |
| 11 | Giáo viên | Dựng bản đồ/lớp | `pages/teacher-map-build.html` | C/R/U/D | Xây bản đồ, định nghĩa lớp chồng & dữ liệu lớp | **Quyền (SV2)** |
| 12 | Giáo viên | Soạn bài học | `pages/teacher-lesson-build.html` | C/R/U/D | Soạn bài học gắn bản đồ, địa danh, lớp chồng | **Quyền (SV2)** |
| 13 | Giáo viên | Giao & chấm bài | `pages/teacher-assignment.html` | C/R/U | Giao bài, đặt hạn nộp, chấm điểm & phản hồi | **Quyền (SV2)** |
| 14 | Quản trị viên | Dashboard Admin | `pages/admin-dashboard.html` | R | Thống kê người dùng, nội dung, hoạt động hệ thống | **Đạt (SV3)** |
| 15 | Quản trị viên | Quản lý tài khoản | `pages/admin-user-management.html` | C/R/U/D | Tạo/vô hiệu hóa tài khoản, gán vai trò, lớp | **Đạt (SV3)** |
| 16 | Quản trị viên | Cấu hình hệ thống | `pages/admin-config.html` | C/R/U | Quản lý danh mục vùng, loại lớp bản đồ | **Đạt (SV3)** |

## 2. Màn hình dùng chung (SV3 Đạt chủ trì)

| # | Màn hình | Tệp | Chức năng | Phụ trách |
| :-: | :--- | :--- | :--- | :---: |
| 17 | Đăng nhập | `pages/login.html` | Đăng nhập giả lập theo vai trò (HS/GV/Admin) | **Đạt (SV3)** |
| 18 | Quên mật khẩu | `pages/forgot-password.html` | Khôi phục mật khẩu (validation + thông báo) | **Đạt (SV3)** |
| 19 | Hồ sơ cá nhân | `pages/profile.html` | Xem/cập nhật thông tin tài khoản | **Đạt (SV3)** |
| 20 | Cài đặt | `pages/settings.html` | Tùy chọn hiển thị / chế độ giao diện | **Đạt (SV3)** |
| 21 | Thông báo | `pages/notifications.html` | Danh sách thông báo bài giao/chấm điểm | **Đạt (SV3)** |
| 22 | Không có quyền | `pages/403.html` | Trang báo lỗi 403 khi sai vai trò | **Đạt (SV3)** |
| 23 | Không tìm thấy | `pages/404.html` | Trang báo lỗi 404 khi sai đường dẫn | **Đạt (SV3)** |
