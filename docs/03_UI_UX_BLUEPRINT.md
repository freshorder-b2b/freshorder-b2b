# 03. Đặc tả Giao diện & Trải nghiệm (UI/UX Blueprint)

Phụ trách: **Lý Minh Đạt** (`@AnhDatGiaSu2006` — Frontend Dev 1)

- **Bản sắc thị giác:** Nền trời đêm vùng trồng rau vẽ bằng SVG (`js/ui/scene.js`) phản ánh đặc thù ca đặt hàng đêm (`22:00 – 02:00`), kết hợp thẻ nội dung nền trắng sắc nét (`css/light.css`) để bếp trưởng thao tác nhanh không mỏi mắt.
- **Bộ font ngoại tuyến:** Nhúng sẵn 15 tệp `Plus Jakarta Sans` (`.woff2`) trong `fonts/` và `css/fonts.css`.
- **Trải nghiệm người mới:** Thanh hướng dẫn 3 bước (ẩn/mở lại qua `localStorage`), ô tìm kiếm chỉ lọc mặt hàng (tránh bấm nhầm), giỏ hàng dính cố định cột phải trên Desktop và thanh giỏ hàng dính đáy trên Mobile (`<= 1100px`).

## Xác nhận kiểm tra giao diện trước phát hành (M4 – 17/12)
- Đã kiểm tra thực tế trên bản hợp nhất `main` (commit `976e16e`) ở Desktop (`1366×900`) và Mobile (`390×844`): màn chọn cổng, đăng nhập Nhà hàng / Kho NCC, đăng ký và trang Đặt hàng (danh mục, giỏ hàng) hiển thị cân đối, không tràn ngang, không lỗi Console.
- Giao diện Đêm (`tokens.css`) là mặc định; `light.css` được nạp cố định để làm sáng thẻ nội dung và đơn giản hoá bố cục, bản phát hành không có nút chuyển Đêm/Sáng.
- Bộ font tiếng Việt `Plus Jakarta Sans` đủ 15 tệp `.woff2` offline: khi chặn mạng ngoài, chữ có dấu vẫn hiển thị đúng font, không lỗi 404.
