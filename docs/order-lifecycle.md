# Vòng đời đơn hàng & Quy tắc thanh toán FreshOrder

Phụ trách: **Nguyễn Thành Đạt** (`@nguyenDat0909` — Frontend Dev 2)

## 1. Máy trạng thái 5 bước
`Chờ duyệt` → `Đã xác nhận` *(xếp xe)* → `Đang giao` → `Đã giao`, hoặc nhánh `Đã hủy`.

## 2. Quy tắc hoàn tồn kho & chống trùng
- **Đặt hàng:** Trừ tồn ngay (`ORDER_LOCK`), sinh `idemKey` chống bấm đúp; chọn 22 khung giờ (loại nghỉ trưa `11:00–13:00`), hỗ trợ đặt ca đêm `00:00–02:59` giao sáng cùng ngày.
- **Hủy đơn:** Nhà hàng tự hủy khi *Chờ duyệt*; Kho từ chối khi *Chờ duyệt* hoặc *Đã xác nhận* (bắt buộc lý do `>= 3` ký tự). Hoàn tồn đúng 1 lần (`CANCEL_REFUND`), chặn hủy lần 2 (`HTTP 409`).
- **Thanh toán:** Hỗ trợ `VietQR` (có nút *Xem mã QR* trong *Đơn của tôi*), `COD` và `Công nợ 7 ngày`. Hiển thị mã QR không đồng nghĩa đã trả tiền; chỉ Kho xác nhận *Đã thu*.
