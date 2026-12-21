# cse122-geoatlas-team10

**GeoAtlas — Hệ thống hỗ trợ giảng dạy và học tập môn Địa lý** (BTL-10 · CSE122).

## 1. Giới thiệu sản phẩm
GeoAtlas giúp giáo viên dựng học liệu trực quan (bản đồ tương tác, lớp chồng khí hậu/địa hình/dân cư, bài học, quiz) và giúp học sinh tiếp thu kiến thức Địa lý THPT sinh động qua bản đồ tương tác, lớp chồng thông tin và trắc nghiệm có hình ảnh. Sản phẩm sử dụng Frontend nhiều trang, nhiều vai trò và Mock API (`db.json` / JSON Server).

## 2. Thành viên nhóm & Phân công
| Vai trò | Thành viên | Phụ trách chính | Trách nhiệm chéo |
|---|---|---|---|
| **SV1** | Thành viên 1 | Khách (3) + Học sinh (5): bản đồ tương tác, lớp chồng, quiz, nộp bài | Giao diện dùng chung, Responsive |
| **SV2** | Quyền | Giáo viên (5): vùng/địa danh, dựng bản đồ/lớp, bài học, giao & chấm bài | JavaScript, dữ liệu, Mock API, Review PR |
| **SV3 (Trưởng nhóm)** | Đạt | Quản trị viên (3) + Khởi tạo repo, tích hợp bố cục, điều hướng | Nhất quán toàn dự án, phát hành (`dev` → `main`) |

## 3. Cấu trúc thư mục
- `docs/`: Đề xuất dự án, bảng kiểm kê 16 màn hình, phân công nhóm, báo cáo AI.
- `design/`: Link Figma/Canva và mockup.
- `pages/`: Các trang HTML theo vai trò.
- `assets/`: Hình ảnh, icons, dữ liệu tĩnh.
- `css/`: `style.css`, `responsive.css`.
- `js/`: `main.js`, `api.js`, `modules/`.
- `db.json`: Mock API (JSON Server).

## 4. Chạy Mock API (Local)
```bash
npx json-server --watch db.json --port 3000
```

## 5. Quy trình Git & Conventional Commits
- Nhánh: `main` (phát hành), `dev` (tích hợp), `feature/...` hoặc `chore/...` (tách từ `dev`).
- Quy trình: `task → branch → code → commit → push → PR → review → merge dev → test → merge main`.
- Conventional Commits: `feat:`, `fix:`, `style:`, `refactor:`, `docs:`, `chore:`. Nghiêm cấm commit `update`, `done`, `final`, `fix code`.
