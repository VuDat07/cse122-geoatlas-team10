# Design System tối thiểu — GeoAtlas (BTL-10)

> Tài liệu thống nhất giao diện cho cả 3 thành viên (Đạt, Lợi, Quyền) trước khi dựng Mockup Figma và viết CSS.

## 1. Bảng màu (Color Tokens — Thiên hướng Xanh lá cây / Địa lý)

| Token | Giá trị Hex | Mục đích sử dụng |
| :--- | :--- | :--- |
| `--color-primary` | `#15803D` | Xanh lá cây chủ đạo (Forest Green) / nút chính / active |
| `--color-primary-hover` | `#166534` | Hover nút chính (Deep Leaf) |
| `--color-primary-soft` | `#DCFCE7` | Nền nhấn nhẹ / badge / mục đang chọn |
| `--color-secondary` | `#059669` | Xanh ngọc lục bảo (Emerald) / nút phụ / liên kết |
| `--color-accent` | `#D97706` | Vàng hổ phách (điểm nhấn, cảnh báo nhẹ) |
| `--color-bg` | `#F4FAF6` | Nền trang tổng thể (ánh xanh lá dịu mắt) |
| `--color-surface` | `#FFFFFF` | Nền card, bảng, modal |
| `--color-text` | `#0F291E` | Chữ tiêu đề & nội dung chính (xanh đen) |
| `--color-muted` | `#4B6B5C` | Chữ phụ, mô tả, nhãn |
| `--color-border` | `#CFE8D8` | Viền card, input, table |
| `--color-success` | `#16A34A` | Hoàn thành / Đúng / Hợp lệ |
| `--color-warning` | `#EA580C` | Đang chờ / Cảnh báo |
| `--color-danger` | `#DC2626` | Lỗi / Từ chối / Xóa |

### Màu quy ước cho Lớp chồng bản đồ (`mapLayers`)
- **Khí hậu (`climate`):** `#F59E0B` (Cam)
- **Địa hình (`terrain`):** `#65A30D` (Xanh rêu)
- **Dân cư (`population`):** `#E11D48` (Đỏ hồng)
- **Kinh tế (`economy`):** `#2563EB` (Xanh dương)

---

## 2. Typography & Spacing
- **Font chữ:** `'Inter', system-ui, -apple-system, sans-serif`
- **Cỡ chữ:** H1 `28px` | H2 `22px` | H3 `18px` | Body `15px` | Small/Caption `13px`
- **Bo góc:** Card `12px` | Button & Input `8px` | Badge `999px`
- **Khoảng cách chuẩn:** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`
- **Breakpoints Responsive:**
  - Desktop: `>= 1024px` (Sidebar trái 240px + Main content)
  - Tablet: `768px – 1023px` (Sidebar thu gọn / drawer)
  - Mobile: `< 768px` (1 cột, menu hamburger, bảng cuộn ngang hoặc chuyển sang card)

---

## 3. Component dùng chung bắt buộc
1. **Topbar / Navbar:** Logo GeoAtlas, tên vai trò đang đăng nhập, chuông thông báo (`notifications.html`), avatar/profile (`profile.html`), nút Đăng xuất.
2. **Sidebar theo vai trò:** Chỉ hiện các mục thuộc đúng vai trò (Khách / Học sinh / Giáo viên / Admin).
3. **Stat Card:** Số liệu tóm tắt trên Dashboard.
4. **Filter Bar:** Ô tìm kiếm + dropdown lọc theo vùng/lớp + nút Thêm mới.
5. **Form + Validation:** Nhãn rõ ràng, báo lỗi màu đỏ ngay dưới ô nhập sai, nút Submit có trạng thái disabled khi đang gửi.
6. **Modal / Drawer & Toast Notification:** Xác nhận xóa/lưu trữ và thông báo thành công/lỗi.

---

## 4. Bao phủ 9 trạng thái giao diện bắt buộc
Mỗi màn hình khi thiết kế Figma và viết JS cần thể hiện được các trạng thái phù hợp:
1. **Đang tải (Loading):** Skeleton hoặc spinner khi lấy dữ liệu từ `api.js`.
2. **Rỗng (Empty):** Thông báo + nút hành động khi chưa có vùng/bài học/bài nộp nào.
3. **Thành công (Success):** Toast xanh + cập nhật danh sách ngay.
4. **Lỗi (Error):** Banner/toast đỏ + nút "Thử lại" khi API lỗi hoặc form không hợp lệ.
5. **Vô hiệu hóa (Disabled):** Nút bị khóa khi thiếu quyền hoặc đang xử lý.
6. **Đang chờ (Pending):** Bài tập đã nộp chờ giáo viên chấm.
7. **Bị từ chối (Rejected):** Yêu cầu/tài khoản bị từ chối hoặc quá hạn.
8. **Hoàn thành (Completed):** Bài học/quiz đã làm xong.
9. **Đã hủy / Lưu trữ (Archived):** Dữ liệu cũ ẩn khỏi danh sách chính nhưng vẫn tra cứu được.
