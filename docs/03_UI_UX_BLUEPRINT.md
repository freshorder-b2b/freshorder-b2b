# 03. Đặc tả Giao diện & Trải nghiệm (UI/UX Blueprint)

Phụ trách: **Lý Minh Đạt** (`@AnhDatGiaSu2006` — Frontend Dev 1)

- **Bản sắc thị giác:** Nền trời đêm vùng trồng rau vẽ bằng SVG (`js/ui/scene.js`) phản ánh đặc thù ca đặt hàng đêm (`22:00 – 02:00`), kết hợp thẻ nội dung nền trắng sắc nét (`css/light.css`) để bếp trưởng thao tác nhanh không mỏi mắt.
- **Bộ font ngoại tuyến:** Nhúng sẵn 15 tệp `Plus Jakarta Sans` (`.woff2`) trong `fonts/` và `css/fonts.css`.
- **Trải nghiệm người mới:** Thanh hướng dẫn 3 bước (ẩn/mở lại qua `localStorage`), ô tìm kiếm chỉ lọc mặt hàng (tránh bấm nhầm), giỏ hàng dính cố định cột phải trên Desktop và thanh giỏ hàng dính đáy trên Mobile (`<= 1100px`).
