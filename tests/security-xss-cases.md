# Kịch bản Kiểm thử Bảo mật & Chống Stored XSS (NFR-02)

Phụ trách QA/QC: **Trịnh Minh Đạt (`@mdattrnh`)**

## 1. Mục tiêu
Xác nhận toàn bộ dữ liệu người dùng nhập vào (tên nhà hàng khi tự đăng ký, địa chỉ, ghi chú đơn hàng, lý do hủy/từ chối đơn) đều được thoát HTML qua `FO.esc()` trước khi đưa vào `innerHTML`, không để mã JavaScript độc hại thực thi trên trình duyệt của Nhà hàng hoặc Thủ kho NCC.

## 2. Danh sách ca kiểm thử bảo mật

| Mã ca | Kịch bản tấn công / Truy cập trái phép | Đầu vào thử nghiệm | Kết quả mong đợi | Kết quả thực tế |
|---|---|---|---|---|
| **SEC-01** | Stored XSS qua tên nhà hàng khi tự đăng ký (`#dangky`) | `<b>Quán</b> <img src=x onerror="window.__xssFired=true">QuanXSS` | Render thành chuỗi văn bản thuần ở cả 5 tab Kho NCC (`Đơn ca này`, `Công nợ`...); `window.__xssFired === false` | **ĐẠT** |
| **SEC-02** | Stored XSS qua lý do hủy đơn / từ chối đơn | `<script>alert(1)</script> Đổi món` | Hiển thị nguyên văn chuỗi ký tự đã thoát trong thẻ đơn và Phiếu xuất kho A4 | **ĐẠT** |
| **SEC-03** | Đăng nhập chéo cổng (tài khoản Kho vào Cổng Nhà hàng) | `kho_ncc` / `Kho@2026` tại `#login` | Trả mã `403`, từ chối phiên và hiển thị thông báo chuyển sang Cổng Kho NCC | **ĐẠT** |
| **SEC-04** | Truy cập trực tiếp URL `#admin` bằng tài khoản Nhà hàng | `nhahang_a` điều hướng tới `#admin` | Router tự động chặn và điều hướng về `#shop` | **ĐẠT** |
| **SEC-05** | Truy vấn đơn hàng & công nợ của nhà hàng khác (mô phỏng RLS) | `nhahang_a` gọi `listOrders(u, 'r2')` và `debtReport(u, 'r2')` | `listOrders` trả `0` đơn; `debtReport` trả mã `403` | **ĐẠT** |
