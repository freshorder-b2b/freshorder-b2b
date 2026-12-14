# 01. Kiến trúc hệ thống FreshOrder B2B

Phụ trách: **Phạm Tuấn Đạt** (`@td22042006` — PM / BA Lead)

## 1. Tổng quan 2 cổng nghiệp vụ
- **Cổng Nhà hàng (`#login`, `#dangky`, `#shop`, `#orders`):** duyệt danh mục giá sỉ, tìm kiếm tiếng Việt không dấu, giỏ hàng tính kg, đặt lại 1 chạm, chọn 22 khung giờ giao, thanh toán VietQR/COD/Công nợ và tự hủy khi đơn còn *Chờ duyệt*.
- **Cổng Kho Nhà cung cấp (`#ncc`, `#admin`):** xử lý vòng đời đơn 4 bước (*Duyệt → Xuất kho → Đã giao → Đã thu*), in phiếu xuất kho A4, quản lý mặt hàng & giá sỉ, nhật ký kho (`inventory_logs`) xuất CSV và đối soát công nợ chu kỳ 7 ngày.

## 2. Phân lớp mã nguồn (Zero-Dependency Modular SPA)
- `js/core/`: hàm nghiệp vụ thuần (`validators.js`), dữ liệu khởi tạo (`seed.js`), kho đồng bộ `BroadcastChannel` (`db.js`) và API mô phỏng ACID/RLS (`api.js`).
- `js/app/` & `js/shop/`: trạng thái dùng chung, đăng nhập 2 cổng, định tuyến phân quyền RLS, lưới mặt hàng và giỏ hàng.
- `js/orders/`: thanh tiến trình 4 bước, VietQR, hộp thoại Checkout 22 khung giờ, Đặt lại 1 chạm và Hủy hoàn kho.
- `js/admin/`: phiếu xuất kho A4, xuất CSV UTF-8 và 5 tab quản trị Kho NCC.
- `database/`: lược đồ PostgreSQL/Supabase 8 bảng chuẩn 3NF, RLS Policies và 3 hàm ACID RPC cho triển khai Production.
