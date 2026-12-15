# Ma trận Kiểm thử Giá trị Biên & Tình huống Ngoại lệ (Edge Cases)

Phụ trách QA/QC: **Trịnh Minh Đạt (`@mdattrnh`)**

| Nhóm | Ca biên | Dữ liệu đầu vào | Kết quả mong đợi | Trạng thái |
|---|---|---|---|---|
| **Số lượng (`parseQty`)** | Thập phân dấu phẩy | `3,5` | Hợp lệ → `3500` gram (`3,5 kg`) | ĐẠT |
| **Số lượng (`parseQty`)** | Giá trị 0 và số âm | `0`, `-1`, `-5` | Chặn nhập, báo lỗi rõ ràng | ĐẠT |
| **Số lượng (`parseQty`)** | Quá 3 chữ số thập phân | `1.2345` | Chặn nhập | ĐẠT |
| **Số lượng (`parseQty`)** | Vượt tải trọng tối đa | `501` | Chặn (`<= 500 kg`) | ĐẠT |
| **Đơn giá (`parsePrice`)** | Dấu chấm ngăn cách nghìn & hậu tố | `25.500`, `25.500 đ` | Hợp lệ → `25500` VND | ĐẠT |
| **Đơn giá (`parsePrice`)** | Dưới ngưỡng hoặc sai định dạng | `500`, `25.5` | Chặn nhập | ĐẠT |
| **Tồn kho (`setStock`)** | Đưa tồn kho về 0 bằng dấu phẩy | `0,0` | Hợp lệ → cập nhật tồn = `0` gram | ĐẠT |
| **Khung giờ giao** | Khung nghỉ trưa | `11:00–12:00`, `12:00–13:00` | Chặn (`HTTP 400`), chỉ cho phép 22 khung hợp lệ | ĐẠT |
| **Chống đặt trùng** | Bấm đúp cùng `idemKey` | Gửi 2 lần cùng `idemKey` | Lần 2 trả `replay: true`, chỉ trừ tồn kho 1 lần | ĐẠT |
| **Hủy đơn hoàn kho** | Hủy lặp lại đơn đã hủy | Gọi `cancelOrder` lần 2 | Trả `HTTP 409`, không hoàn tồn kho lần 2 | ĐẠT |
| **Từ chối đơn** | Thủ kho từ chối không lý do | `reason = ""` hoặc `"ab"` | Trả `HTTP 400`, bắt buộc lý do `>= 3` ký tự | ĐẠT |
| **Đặt lại 1 chạm** | Đơn cũ có món hết / thiếu tồn | `p2 = 0 kg`, `p1 = 4 kg` | Loại món hết hàng, giảm món thiếu tồn kèm cảnh báo | ĐẠT |
