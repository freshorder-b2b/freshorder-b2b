# Danh mục Kiểm thử Chấp nhận Người dùng (UAT — AT-01 → AT-08)

Tài liệu nghiệm thu cho **FreshOrder B2B (Nhóm 02)** — phụ trách QA/QC: **Trịnh Minh Đạt (`@mdattrnh`)**.
Mọi kịch bản dưới đây đều đã được kiểm thử tự động trên trình duyệt Chrome (Desktop `1366×900` & Mobile `390×844`) với kết quả **47/47 ĐẠT (0 lỗi JavaScript)**.

| Mã AT | Yêu cầu | Kịch bản kiểm thử | Kết quả |
| :-: | :--- | :--- | :-: |
| **AT-01** | `FR-01`, `NFR-02` | Đăng nhập sai cổng bị chặn (`403`); `nhahang_a` chỉ thấy *Đặt hàng* & *Đơn của tôi*; gõ thẳng `#admin` bị đẩy về `#shop`; `listOrders`/`debtReport` cách ly theo `restaurantId`. | **ĐẠT** |
| **AT-02** | `FR-02`, `NFR-01` | Duyệt danh mục mặt hàng, lọc theo nhóm, tìm kiếm tiếng Việt không dấu (`ca chua`, `khoai`) chỉ lọc danh sách chứ không tự thêm vào giỏ. | **ĐẠT** |
| **AT-03** | `FR-03`, `NFR-01` | Nhập `3,5` kg Cải ngọt → `87.500 đ`; chặn `0`, `-5`, `abc`, `< 0,1 kg`, `> 500 kg`, `> 3` chữ số thập phân và đặt vượt tồn kho (`HTTP 409`). | **ĐẠT** |
| **AT-04** | `FR-04` | Đặt lại 1 chạm từ `FO-1002`: tự nạp lại theo giá hôm nay, loại món hết hàng/ngừng bán và tự giảm số lượng nếu tồn không đủ; chặn nạp rỗng khi tất cả hết hàng. | **ĐẠT** |
| **AT-05** | `FR-05`, `FR-06` | Xác nhận đơn với 22 khung giờ (trừ nghỉ trưa `11:00–13:00`), hỗ trợ `VietQR`/`COD`/`Công nợ`, chống bấm đúp bằng `idemKey`, hiện mã VietQR và cho mở lại mã QR ở *Đơn của tôi*. | **ĐẠT** |
| **AT-06** | `FR-07` | Kho cập nhật giá `"25.500"` → `25.500 đ/kg`, tồn kho `0` / `0,0`, thêm mặt hàng mới và đồng bộ tức thời sang tab Nhà hàng qua `BroadcastChannel`. | **ĐẠT** |
| **AT-07** | `FR-08`, `FR-09` | Đặt 20 kg Cà chua (`100 → 80 kg`), hủy đơn hoàn kho (`80 → 100 kg`), chặn hủy lần 2 (`409`); Kho từ chối bắt buộc lý do `≥ 3` ký tự; ghi đủ `ORDER_LOCK` & `CANCEL_REFUND`. | **ĐẠT** |
| **AT-08** | `FR-10` | Đối soát công nợ 7 ngày khớp tổng từng đơn; in phiếu xuất kho theo ngày giao; xuất CSV UTF-8 BOM; chống Stored XSS ở tên nhà hàng/mặt hàng; khôi phục dữ liệu mẫu đặt lại sạch bộ lọc. | **ĐẠT** |
## Nhật ký chạy tích hợp toàn phần (M3 – 16/12)

- **Môi trường:** Chrome Desktop (`1366×900`) & Mobile (`390×844`), đủ 100% mô-đun (`catalog`, `cart`, `router`, `orders`, `admin`).
- **Kết quả `tests/uat-suite.html`:** `8/8 KỊCH BẢN ĐẠT (100%)` (`AT-01` → `AT-08`), Console 0 lỗi JavaScript.
- **Kết quả Kho NCC (`#admin`):** Duyệt/từ chối đơn, cập nhật giá `25.500`, tồn `0,0`, In phiếu A4 & Xuất CSV UTF-8 BOM hoạt động chính xác.
