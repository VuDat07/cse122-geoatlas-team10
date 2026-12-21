# Bảng kiểm kê màn hình, User Flow & Design System — GeoAtlas (BTL-10)

## 1. Bảng kiểm kê 16 màn hình bắt buộc
| STT | Vai trò | Mục tiêu / Nhiệm vụ | Màn hình | Tệp HTML | CRUD / Trạng thái | Phụ trách | Trạng thái |
|---:|---|---|---|---|---|---|---|
| 1 | Khách | Giới thiệu khóa Địa lý, vùng nổi bật | Trang chủ Khách | `index.html` | R | SV1 (Lợi) | Chưa làm |
| 2 | Khách | Xem thử bản đồ mẫu công khai | Preview bản đồ mẫu | `visitor-preview.html` | R | SV1 (Lợi) | Chưa làm |
| 3 | Khách | Tạo tài khoản học sinh/giáo viên | Đăng ký | `register.html` | C | SV1 (Lợi) | Chưa làm |
| 4 | Học sinh | Theo dõi vùng đã học, điểm quiz | Dashboard HS | `student-dashboard.html` | R | SV1 (Lợi) | Chưa làm |
| 5 | Học sinh | Duyệt bản đồ, click địa danh xem chi tiết | Bản đồ tương tác | `student-map.html` | R | SV1 (Lợi) | Chưa làm |
| 6 | Học sinh | Bật/tắt lớp khí hậu, địa hình, dân cư | Lớp chồng | `student-layers.html` | R | SV1 (Lợi) | Chưa làm |
| 7 | Học sinh | Làm quiz trắc nghiệm có hình, xem giải thích | Quiz ôn tập | `student-quiz.html` | C/R | SV1 (Lợi) | Chưa làm |
| 8 | Học sinh | Làm bài tập, nộp bài, xem điểm/phản hồi | Nộp bài | `student-submission.html` | C/R | SV1 (Lợi) | Chưa làm |
| 9 | Giáo viên | Tổng quan lớp, danh sách HS, điểm | Dashboard GV | `teacher-dashboard.html` | R | SV2 (Quyền) | Chưa làm |
| 10 | Giáo viên | Nhập vùng, địa danh, đặc điểm | Quản lý vùng/địa danh | `teacher-region-manage.html` | C/R/U/D | SV2 (Quyền) | Chưa làm |
| 11 | Giáo viên | Xây bản đồ, định nghĩa lớp chồng | Dựng bản đồ/lớp | `teacher-map-build.html` | C/R/U/D | SV2 (Quyền) | Chưa làm |
| 12 | Giáo viên | Soạn bài học gắn bản đồ, địa danh | Soạn bài học | `teacher-lesson-build.html` | C/R/U/D | SV2 (Quyền) | Chưa làm |
| 13 | Giáo viên | Giao bài, hạn nộp, chấm & phản hồi | Giao & chấm bài | `teacher-assignment.html` | C/R/U | SV2 (Quyền) | Chưa làm |
| 14 | Quản trị viên | Xem người dùng, nội dung, hoạt động | Dashboard Admin | `admin-dashboard.html` | R | SV3 (Đạt) | Chưa làm |
| 15 | Quản trị viên | Tạo/vô hiệu hóa tài khoản, gán vai trò/lớp | Quản lý tài khoản | `admin-user-management.html` | C/R/U/D | SV3 (Đạt) | Chưa làm |
| 16 | Quản trị viên | Quản lý vùng, loại lớp bản đồ | Cấu hình hệ thống | `admin-config.html` | C/R/U | SV3 (Đạt) | Chưa làm |

### Màn hình dùng chung bổ sung (Shared / System Screens)
- `login.html` (Đăng nhập theo vai trò), `forgot-password.html` (Quên mật khẩu), `profile.html` (Hồ sơ cá nhân), `notifications.html` (Thông báo), `403.html` & `404.html` (Trang lỗi).
- **Trạng thái bắt buộc trên mỗi màn hình:** Đang tải (`loading`), Rỗng (`empty`), Thành công (`success`), Lỗi (`error`), Vô hiệu hóa (`disabled`).

---

## 2. Hành trình người dùng (User Flow)
- **Khách:** `index.html` → xem `visitor-preview.html` (bản đồ mẫu) → `register.html` / `login.html`.
- **Học sinh:** `login.html` → `student-dashboard.html` → `student-map.html` (khám phá địa danh) ↔ `student-layers.html` (bật/tắt lớp chồng) → `student-quiz.html` (ôn tập & xem giải thích) → `student-submission.html` (nộp bài & xem điểm).
- **Giáo viên:** `login.html` → `teacher-dashboard.html` → `teacher-region-manage.html` (tạo vùng/địa danh) → `teacher-map-build.html` (dựng lớp bản đồ) → `teacher-lesson-build.html` (soạn bài) → `teacher-assignment.html` (giao bài & chấm điểm).
- **Quản trị viên:** `login.html` → `admin-dashboard.html` → `admin-user-management.html` (duyệt/khóa tài khoản, gán lớp) → `admin-config.html` (cấu hình vùng & loại lớp bản đồ).

---

## 3. Design System thống nhất (Bảng màu, Font, Component)
- **Bảng màu (GeoAtlas Palette):**
  - Primary (Địa lý / Bản đồ): `#1D4ED8` (Hover: `#1E40AF`)
  - Secondary (Tự nhiên / Sinh thái): `#0F766E`
  - Accent (Khí hậu / Điểm nhấn): `#D97706`
  - Semantic: Success `#16A34A`, Warning `#CA8A04`, Danger `#DC2626`
  - Neutral: Background `#F8FAFC`, Surface `#FFFFFF`, Text `#0F172A`, Muted `#475569`, Border `#E2E8F0`
- **Typography:** `Inter` / `system-ui, -apple-system, sans-serif` (H1 `28px`, H2 `22px`, H3 `18px`, Body `15px`, Small `13px`).
- **Component dùng chung:** Top Navbar / Role Sidebar, `.card`, `.btn` (`primary`, `secondary`, `danger`, `outline`), `.badge` (trạng thái/vai trò), `.table`, `.modal`, `.toast`, `.state-box` (Loading / Empty / Error).
