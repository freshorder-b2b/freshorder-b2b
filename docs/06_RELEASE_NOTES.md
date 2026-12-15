# Ghi chú Phát hành (Release Notes) – FreshOrder B2B v1.0

## Phiên bản `v1.0.0` (Học kỳ cuối 2026 – Nhóm 02 UEH ITPM)

### Điểm nổi bật của bản phát hành
- **Kiến trúc 2 cổng tách biệt:** Cổng Nhà hàng (`#login`, `#dangky`, `#shop`, `#orders`) và Cổng Kho NCC (`#ncc`, `#admin`) kèm phân quyền chặn truy cập chéo cổng (`HTTP 403`).
- **Tối ưu ca đặt hàng đêm (`22:00–02:00`):** Giao diện nền đêm `#091128` + màu nhấn xanh ngọc `#2dd4bf`, hỗ trợ chuyển chế độ sáng (`css/light.css`), bộ font tiếng Việt `Plus Jakarta Sans` nhúng 100% offline.
- **Đầy đủ 10/10 yêu cầu chức năng (`FR-01` → `FR-10`):** Tìm kiếm không dấu, đặt số thập phân (`3,5 kg`), đặt lại 1 chạm, 22 khung giờ giao (trừ nghỉ trưa `11:00–13:00`), VietQR SVG minh họa (có nút `Xem mã QR` cho đơn chưa thanh toán), 5 tab quản trị Kho NCC, in Phiếu xuất kho A4 và xuất CSV UTF-8 BOM.
- **An toàn dữ liệu & Kiểm thử:** Chống Stored XSS trên toàn bộ 5 tab quản trị qua `FO.esc()`, đồng bộ đa tab an toàn qua `syncLatest()`, đạt **8/8 kịch bản UAT** (`tests/uat-suite.html`) và **48/48 kiểm thử tích hợp Chrome E2E**.

### Checklist trước khi đóng gói phát hành
- [x] Toàn bộ mã nguồn phân tách sạch vào 6 thư mục (`database/`, `docs/`, `fonts/`, `css/`, `js/`, `tests/`)
- [x] Kiểm tra không còn lỗi JavaScript trong Console trên Desktop (`1366×900`) và Mobile (`390×844`)
- [x] Chạy `tests/uat-suite.html` đạt `8/8 KỊCH BẢN ĐẠT (100%)`
- [x] Đồng bộ tài liệu `README.md`, `docs/INSTALL.md` và gói bàn giao `FreshOrder-Demo.zip`
