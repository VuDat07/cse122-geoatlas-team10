# GeoAtlas UI v2 Guide (`body.ui-v2`)

Hướng dẫn áp dụng hệ giao diện tái sử dụng **`ui-v2`** trong `css/style.css` cho bất kỳ trang HTML nào trong GeoAtlas mà không làm ảnh hưởng đến các trang chưa bật.

---

## 1. Cách kích hoạt trên một trang mới

1. Tải 3 họ chữ hỗ trợ đầy đủ dấu tiếng Việt (`Inter`, `Lora`, `JetBrains Mono`) trong `<head>`.
2. Gắn lớp `ui-v2` lên thẻ `<body>` (có thể đi cùng lớp riêng của trang như `page-home` hoặc `page-preview`).

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tiêu đề trang — GeoAtlas</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=JetBrains+Mono:ital,wght@0,400;0,500;1,400&amp;family=Lora:ital,wght@0,600;0,700;1,600;1,700&amp;display=swap">
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/responsive.css">
</head>
<body class="ui-v2">
  ...
</body>
</html>
```

> **Quy tắc cô lập:** Các trang **không** có `class="ui-v2"` trên `<body>` sẽ giữ nguyên giao diện gốc. Style chỉ dành riêng cho một màn hình (ví dụ hero toàn màn hình, cuộn ghim trang chủ) đặt dưới `body.page-<ten-trang>`.

---

## 2. Biến CSS (CSS Variables)

### Biến màu kế thừa từ `:root` (`css/style.css`)
Mọi màu trong `ui-v2` đều lấy từ `:root` (nền sáng, tông xanh rừng):

| Biến | Giá trị | Mục đích |
| :--- | :--- | :--- |
| `--color-primary` | `#15803d` | Nút chính, đường dẫn nhấn, nhãn eyebrow, liên kết nổi bật |
| `--color-primary-hover` | `#166534` | Trạng thái hover của nút chính và liên kết |
| `--color-primary-soft` | `#dcfce7` | Nền nút phụ (`.btn-secondary`), nhãn nhấn trên ảnh tối |
| `--color-bg` | `#f4faf6` | Nền trang tổng thể và section xen kẽ (`.ui-section--bg`) |
| `--color-surface` | `#ffffff` | Nền card, thanh điều hướng, section trắng (`.ui-section--white`) |
| `--color-text` | `#0f291e` | Tiêu đề, chữ nội dung chính |
| `--color-muted` | `#4b6b5c` | Mô tả phụ, liên kết nav chưa active, footer |
| `--color-border` | `#cfe8d8` | Đường viền vuông góc cho card, input, bảng, vách ngăn |

### Biến riêng của `body.ui-v2`

| Biến | Giá trị mặc định | Ghi chú |
| :--- | :--- | :--- |
| `--ui-display` | `'Lora', Georgia, 'Times New Roman', serif` | Font tiêu đề biên tập (italic, 700), đầy đủ dấu tiếng Việt |
| `--ui-mono` | `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace` | Font nhãn eyebrow, số thứ tự (`01 / 03`) |
| `--ui-inset` | `clamp(20px, 5vw, 64px)` | Lề ngang tự co giãn (`24px` ở `<=1100px`, `16px` ở `<=767px`) |
| `--ui-ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | Đường cong chuyển động chung |
| `--sea` | `#e9f2ec` | Nền biển cho bản đồ và khung ảnh dự phòng |
| `--r-tdmnpb`, `--r-dbsh`, `--r-btb`, `--r-dhntb`, `--r-tn`, `--r-dnb`, `--r-dbscl` | 7 sắc độ vùng | Tông màu 7 vùng kinh tế - xã hội Việt Nam (dùng với `--tone`) |

---

## 3. Danh sách Class tái sử dụng & Ví dụ

### 3.1. Bố cục khung & Section
- `.ui-shell` (tương thích ngược `.home-shell`): Khung chứa tối đa `1280px`, căn giữa với lề ngang `var(--ui-inset)`.
- `.ui-section`: Khối nội dung dọc (`padding: 88px 0`).
- `.ui-section--white`: Nền trắng `var(--color-surface)`.
- `.ui-section--bg`: Nền `var(--color-bg)` kèm đường viền trên `var(--color-border)`.

```html
<section class="ui-section ui-section--white">
  <div class="ui-shell">
    <p class="ui-eyebrow">Chuyên đề địa lí</p>
    <h2 class="ui-section-title">Khí hậu và địa hình Việt Nam</h2>
  </div>
</section>
```

---

### 3.2. Typography & Headings
- `h1`, `h2`, `h3`: Tự động dùng `var(--ui-display)` (`Lora`, italic, bold, `var(--color-text)`).
- `.ui-eyebrow` (tương thích `.home-eyebrow`): Nhãn nhỏ phía trên tiêu đề (`JetBrains Mono`, chữ hoa, màu `--color-primary`).
- `.ui-section-title` (tương thích `.home-section__title`): Tiêu đề mục kích thước `clamp(1.75rem, 3.2vw, 2.5rem)`.
- `.ui-link`: Liên kết biên tập có gạch chân mảnh màu `--color-primary`.

```html
<p class="ui-eyebrow">Địa lí 12 · Tự nhiên</p>
<h1 class="ui-section-title">Đồng bằng sông Cửu Long</h1>
<p>Vùng trọng điểm lương thực, cây ăn quả và thủy sản.</p>
<a class="ui-link" href="visitor-preview.html">Mở trên bản đồ →</a>
```

---

### 3.3. Thanh điều hướng (`.topbar`)
- Mặc định trên `body.ui-v2`: `.topbar` là thanh **nền sáng mờ cố định khi cuộn** (`position: sticky`), cao `68px` (`64px` trên di động), chữ tối trên nền trắng.
- Modifier `.topbar--overlay`: Dùng cho trang có **ảnh hero toàn màn hình** ở đầu trang. Thanh nav trong suốt với chữ trắng khi ở đầu trang, và tự chuyển sang nền sáng khi JS thêm class `.is-scrolled` vào `.topbar`.
- Các lớp con giữ nguyên cấu trúc hiện có: `.topbar-inner`, `.brand`, `.brand-mark`, `.nav-links`, `.topbar-actions`, `#menu-toggle.menu-toggle` (tự động hoạt động với `js/main.js`).

```html
<!-- Mặc định (nền sáng sticky cho các trang nội dung) -->
<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="index.html">
      <span class="brand-mark" aria-hidden="true"><!-- SVG icon --></span>
      <span>GeoAtlas</span>
    </a>
    <nav aria-label="Điều hướng chính">
      <ul id="nav-menu" class="nav-links">
        <li><a href="index.html">Trang chủ</a></li>
        <li><a href="visitor-preview.html" class="active" aria-current="page">Bản đồ mẫu</a></li>
        <li><a href="register.html">Đăng ký</a></li>
      </ul>
    </nav>
    <div class="topbar-actions">
      <a class="btn btn-outline" href="register.html">Đăng nhập</a>
      <button type="button" id="menu-toggle" class="menu-toggle" aria-expanded="false" aria-controls="nav-menu" aria-label="Mở menu">
        <!-- Menu SVG -->
      </button>
    </div>
  </div>
</header>

<!-- Biến thể trong suốt đè lên ảnh hero toàn màn hình (như index.html) -->
<header class="topbar topbar--overlay">...</header>
```

---

### 3.4. Nút bấm (`.btn`) & Ô nhập (`.form-control`)
Tất cả nút trong `body.ui-v2` đều vuông góc (`border-radius: 0`), chiều cao tối thiểu `44px` đạt chuẩn chạm di động:
- `.btn.btn-primary`: Nền `--color-primary`, chữ trắng (`--color-surface`).
- `.btn.btn-outline`: Nền trắng, viền `--color-border`, chữ `--color-text`.
- `.btn.btn-secondary`: Nền `--color-primary-soft`, chữ `--color-primary`.
- `.form-control`: Ô nhập/dropdown vuông góc đồng bộ.

```html
<div style="display:flex; gap:12px; flex-wrap:wrap;">
  <a class="btn btn-primary" href="visitor-preview.html">Xem bản đồ mẫu →</a>
  <a class="btn btn-outline" href="register.html">Đăng nhập</a>
  <button type="button" class="btn btn-secondary">Đặt lại bộ lọc</button>
</div>
```

---

### 3.5. Thẻ nội dung (`.card`), Thẻ vùng (`.region-card`) & Nhãn (`.chips`)
- `.card`: Thẻ vuông góc nền `--color-surface`, viền `1px solid var(--color-border)`, không đổ bóng (`box-shadow: none`), `padding: 24px`.
- `.region-card`: Thẻ vùng có ảnh tỉ lệ `4/3` (`.region-card__media`), lược đồ vị trí góc phải dưới (`.region-card__locator`), vạch màu vùng `3px` dùng `--tone` (`.region-card__rule`), chỉ mục (`.region-card__index`), tiêu đề (`.region-card__title`), mô tả (`.region-card__desc`), nhóm nhãn (`.chips` / `.chip`), và liên kết (`.region-card__link`).

```html
<!-- Thẻ nội dung cơ bản -->
<article class="card">
  <p class="ui-eyebrow">Ghi chú nhanh</p>
  <h3>Đất đỏ bazan Tây Nguyên</h3>
  <p>Tầng phong hóa sâu, giàu dinh dưỡng, thích hợp trồng cà phê và hồ tiêu.</p>
</article>

<!-- Thẻ vùng địa lí hoàn chỉnh -->
<article class="card region-card" style="--tone: var(--r-tn);">
  <div class="region-card__media">
    <img src="../assets/images/regions/cay-ca-phe-trong-tren-dat-do-bazan.jpg" alt="Cây cà phê trên đất đỏ bazan">
    <img class="region-card__locator" src="../assets/images/vn-focus-tn.svg" alt="Vị trí Tây Nguyên">
  </div>
  <div class="region-card__rule"></div>
  <div class="region-card__body">
    <p class="region-card__index">01 / 03 · Vùng trọng điểm</p>
    <h3 class="region-card__title">Tây Nguyên</h3>
    <p class="region-card__desc">Cao nguyên xếp tầng đất đỏ bazan, khí hậu cận xích đạo mát mẻ.</p>
    <ul class="chips">
      <li class="chip">Đất đỏ bazan</li>
      <li class="chip">Cà phê</li>
    </ul>
    <a class="region-card__link" href="visitor-preview.html">Xem trên bản đồ →</a>
  </div>
</article>
```

---

### 3.6. Chân trang (`.site-footer`)
Kết hợp `.site-footer` với `.ui-shell.site-footer__inner` để căn lề thẳng hàng với nội dung phía trên:

```html
<footer class="site-footer">
  <div class="ui-shell site-footer__inner">
    <p class="site-footer__course">Học phần Phát triển ứng dụng Web cơ bản (CSE122)</p>
    <div class="role-switcher">
      <label for="role-switcher-select">Chuyển vai trò:</label>
      <select id="role-switcher-select" class="form-control">
        <option value="index.html">Khách (Visitor)</option>
        <option value="student-dashboard.html">Học sinh (Student)</option>
      </select>
    </div>
  </div>
</footer>
```

---

## 4. Responsive & Khả năng tiếp cận (A11y)
- **Breakpoints:**
  - `> 1100px`: Lề ngang `clamp(20px, 5vw, 64px)` (tối đa `64px` tại `1280px`).
  - `<= 1100px`: `--ui-inset: 24px`.
  - `<= 767px`: `--ui-inset: 16px`, thanh `.topbar` cao `64px`, hiện nút `#menu-toggle` và menu thả xuống `.nav-links.is-open` nền trắng chữ tối.
- **Vùng chạm & tương phản:** Nút `.btn`, liên kết nav và `.menu-toggle` đảm bảo chiều cao tối thiểu `44px`; giữ nguyên viền `:focus-visible` từ `css/style.css` và tương phản chữ đạt chuẩn WCAG AA.
