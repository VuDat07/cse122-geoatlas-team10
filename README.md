# GeoAtlas — Hệ thống hỗ trợ giảng dạy và học tập môn Địa lý

**Học phần:** Phát triển ứng dụng Web cơ bản (CSE122)  
**Đề tài:** BTL-10 — GeoAtlas  
**Nhóm thực hiện:** Nhóm 10 (3 sinh viên)  
**Trello Board:** [CSE122 - BTL-10 GeoAtlas](https://trello.com/b/eqxvzxjo/cse122-btl-10-geoatlas-nhom-3-sv)

---

## 1. Thành viên & Phân công

| Thành viên | Mã vai trò | Nhiệm vụ chính | Trách nhiệm chéo |
| :--- | :--- | :--- | :--- |
| **Đạt** *(Trưởng nhóm)* | `SV3` | Quản trị viên (3 màn hình) + Màn hình dùng chung | Design System, Điều hướng, Git/Tích hợp & Phát hành (`dev` → `main`) |
| **Lợi** | `SV1` | Khách (3 màn hình) + Học sinh (5 màn hình: Bản đồ tương tác, Lớp chồng, Quiz, Nộp bài, Dashboard) | Kiểm tra Responsive toàn dự án & E2E |
| **Quyền** | `SV2` | Giáo viên (5 màn hình: Dashboard GV, Quản lý vùng/địa danh, Dựng bản đồ/lớp, Soạn bài học, Giao & chấm bài) | Mock API (`db.json`, `js/api.js`), Review PR |

---

## 2. Cấu trúc thư mục dự án

```text
cse122-geoatlas-team10/
├── README.md
├── .gitignore
├── db.json                  # Mock API (JSON Server / LocalStorage)
├── docs/
│   ├── trello-plan.md       # Kế hoạch Trello 4 giai đoạn
│   ├── trello-import.csv    # Dữ liệu import Trello
│   ├── project-proposal.md  # Mô tả đề tài & phạm vi
│   ├── screen-list.md       # Bảng kiểm kê màn hình
│   ├── team-assignment.md   # Phân công chi tiết 3 thành viên
│   └── ai-usage-report.md   # Khai báo sử dụng AI
├── design/
│   ├── figma-link.txt       # Liên kết Figma/Canva
│   └── mockups/             # Ảnh xuất mockup
├── pages/                   # Các trang HTML theo vai trò
├── assets/
│   ├── images/
│   ├── icons/
│   └── data/
├── css/
│   ├── style.css
│   └── responsive.css
└── js/
    ├── main.js
    ├── api.js
    └── modules/
```

---

## 3. Quy trình Git & Quy ước Commit

### Nhánh (Branches)
- `main`: Phiên bản ổn định, chỉ merge từ `dev` sau khi kiểm thử.
- `dev`: Nhánh tích hợp chính của nhóm.
- `feature/<ten-tinh-nang>`: Nhánh phát triển từng task (tạo từ `dev`).
- `chore/<ten-viec>` / `fix/<ten-loi>`: Nhánh cấu hình hoặc sửa lỗi.

### Quy trình làm việc
`Trello Card (To Do → In Progress)` → `Tạo nhánh từ dev` → `Code + Test` → `Commit` → `Push` → `Tạo Pull Request vào dev` → `Review chéo` → `Merge dev` → `Quay Video OBS`

### Quy ước Conventional Commits
- `feat:` Thêm tính năng / màn hình mới
- `fix:` Sửa lỗi
- `style:` Chỉnh sửa CSS / giao diện (không đổi logic)
- `refactor:` Tái cấu trúc mã nguồn
- `docs:` Cập nhật tài liệu
- `chore:` Cấu hình dự án, thư mục, công cụ

> **Lưu ý:** Không dùng các commit chung chung như `update`, `done`, `final`, `fix code`.
# cse122-geoatlas-team10

**GeoAtlas — Hệ thống hỗ trợ giảng dạy và học tập môn Địa lý** (BTL-10 · CSE122).

## 1. Giới thiệu sản phẩm
GeoAtlas giúp giáo viên dựng học liệu trực quan (bản đồ tương tác, lớp chồng khí hậu/địa hình/dân cư, bài học, quiz) và giúp học sinh tiếp thu kiến thức Địa lý THPT sinh động qua bản đồ tương tác, lớp chồng thông tin và trắc nghiệm có hình ảnh. Sản phẩm sử dụng Frontend nhiều trang, nhiều vai trò và Mock API (`db.json` / JSON Server).

## 2. Thành viên nhóm & Phân công
| Vai trò | Thành viên | Phụ trách chính | Trách nhiệm chéo |
|---|---|---|---|
| **SV1** | Lợi | Khách (3) + Học sinh (5): bản đồ tương tác, lớp chồng, quiz, nộp bài | Giao diện dùng chung, Responsive |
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
