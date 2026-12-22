# Đề xuất dự án — GeoAtlas (BTL-10 · CSE122)

- **Tên sản phẩm:** GeoAtlas – Hệ thống hỗ trợ giảng dạy và học tập môn Địa lý
- **Lĩnh vực:** Giáo dục trung học phổ thông (THPT) / Giảng dạy Địa lý
- **Loại sản phẩm:** Web Frontend nhiều vai trò, CRUD, Responsive, tương tác JavaScript, dữ liệu qua Mock API (`db.json` / `LocalStorage`)
- **Nhóm thực hiện:** 3 sinh viên — Đạt (Trưởng nhóm / SV3), Lợi (SV1), Quyền (SV2)

---

## 1. Vấn đề cần giải quyết
- **P1:** Bản đồ tĩnh khó thể hiện sự phân bố và mối quan hệ giữa các lớp thông tin (địa hình, khí hậu, dân cư, kinh tế).
- **P2:** Học sinh khó nắm đặc điểm từng vùng và ý nghĩa vị trí địa lý nếu chỉ đọc slide.
- **P3:** Giáo viên tốn công dựng bản đồ minh họa, khó đồng bộ học liệu giữa các lớp.
- **P4:** Học sinh thiếu kênh tự ôn tập về bản đồ/vùng bằng câu hỏi trắc nghiệm có hình ảnh.

## 2. Mục tiêu sản phẩm
- **O1:** Chuyển bài toán dạy–học Địa lý thành sản phẩm Frontend có hành trình người dùng rõ ràng.
- **O2:** Thiết kế đầy đủ giao diện cho 4 vai trò: Khách (3), Học sinh (5), Giáo viên (5), Quản trị viên (3) + màn hình dùng chung.
- **O3:** Thể hiện CRUD và trạng thái nghiệp vụ cho các thực thể: `users`, `regions`, `places`, `mapLayers`, `layerData`, `lessons`, `quizQuestions`, `quizResults`, `assignments`, `submissions`.
- **O4:** Dùng JavaScript/DOM cho bản đồ tương tác, bật/tắt lớp chồng, tooltip, tìm kiếm, lọc, validation.
- **O5:** Quản lý dữ liệu qua Mock API (`db.json` / JSON Server / `LocalStorage`).
- **O6:** (Tùy chọn nâng cao) Đề xuất và mô phỏng 3 tính năng AI ở Frontend.
- **O7:** Quản lý nhóm qua Trello và GitHub theo nhánh (`main`, `dev`, `feature/...`) + Pull Request.

## 3. Điểm nhấn truyền đạt kiến thức trực quan
1. **Bản đồ tương tác (`student-map.html`):** Bản đồ SVG/Canvas có thể click địa danh, xem tooltip đặc điểm, lọc theo vùng.
2. **Lớp chồng thông tin (`student-layers.html`):** Bật/tắt các lớp khí hậu, địa hình, dân cư, kinh tế trên cùng bản đồ để so sánh.
3. **Quiz ôn tập có hình ảnh (`student-quiz.html`):** Trắc nghiệm kèm ảnh bản đồ/địa hình, giải thích đáp án và liên hệ vùng.
4. **Bài học gắn bản đồ trực quan:** Bài học hiển thị song song nội dung và bản đồ/lớp chồng liên quan.
