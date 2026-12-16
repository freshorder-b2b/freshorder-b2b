# Vòng đời đơn hàng & Quy tắc thanh toán FreshOrder

Phụ trách: **Nguyễn Thành Đạt** (`@nguyenDat0909` — Frontend Dev 2)

## 1. Máy trạng thái 5 bước
`Chờ duyệt` → `Đã xác nhận` *(xếp xe)* → `Đang giao` → `Đã giao`, hoặc nhánh `Đã hủy`.

## 2. Quy tắc hoàn tồn kho & chống trùng
- **Đặt hàng:** Trừ tồn ngay (`ORDER_LOCK`), sinh `idemKey` chống bấm đúp; chọn 22 khung giờ (loại nghỉ trưa `11:00–13:00`), hỗ trợ đặt ca đêm `00:00–02:59` giao sáng cùng ngày.
- **Hủy đơn:** Nhà hàng tự hủy khi *Chờ duyệt*; Kho từ chối khi *Chờ duyệt* hoặc *Đã xác nhận* (bắt buộc lý do `>= 3` ký tự). Hoàn tồn đúng 1 lần (`CANCEL_REFUND`), chặn hủy lần 2 (`HTTP 409`).
- **Thanh toán:** Hỗ trợ `VietQR` (có nút *Xem mã QR* trong *Đơn của tôi*), `COD` và `Công nợ 7 ngày`. Hiển thị mã QR không đồng nghĩa đã trả tiền; chỉ Kho xác nhận *Đã thu*.


## 3. Kết quả kiểm thử liên thông M3 (16/12/2026)

Thực hiện theo Issue #157 trên bản `FreshOrder-Demo (2)` chạy cục bộ bằng `index.html`, với tài khoản thử nghiệm `nhahang_a`.

- **Checkout:** đặt đơn `FO-1005` gồm 1 kg Cải ngọt, giá 25.000 đ/kg, tổng 25.000 đ; chọn giao ngày 17/12/2026, khung `05:00–06:00`, thanh toán `VietQR`. Đơn được tạo và hiển thị **Chưa thanh toán**.
- **Mở lại QR:** từ trang `#orders`, bấm **Xem mã QR**; hộp thoại mở lại đúng đơn `FO-1005` và số tiền 25.000 đ. QR là mã minh họa của demo, chưa xác minh giao dịch ngân hàng.
- **Đặt lại đơn:** bấm **Đặt lại đơn này**; giỏ được nạp 1 kg Cải ngọt theo giá hiện hành 25.000 đ/kg và chuyển về trang đặt hàng.
- **Hủy và hoàn tồn:** tồn Cải ngọt trước đặt là 120 kg, sau đặt còn 119 kg. Hủy `FO-1005` với lý do kiểm thử M3; hệ thống thông báo hoàn 1 kg, kiểm tra lại danh mục thấy tồn trở về 120 kg.

**Phạm vi xác nhận:** lượt thử trên kiểm chứng luồng Checkout → Đơn của tôi → mở lại QR → đặt lại → hủy đơn trên bản ZIP (2). Chưa chạy đủ 22 khung giờ, ca đêm, tình huống gọi hủy lần hai hoặc đối chiếu bản ZIP với commit `main` hiện hành; các nội dung này cần kiểm thử bổ sung trước khi kết luận toàn bộ AT-05/AT-07 đạt.
