# FreshOrder: thiết kế giao diện

> **Cập nhật 14/12/2026 – bố cục đơn giản cho người mới.** Giữ nền đêm của bản gốc, nhưng bỏ chế độ Mặt cân và băng chuyền. Trang Đặt hàng có hướng dẫn 3 bước, ô tìm kiếm chỉ để lọc mặt hàng, lưới mặt hàng hiện hết (không kéo ngang), nút **Thêm** có chữ, giỏ hàng dạng danh sách ở cột phải (trên điện thoại có thanh giỏ hàng ở đáy màn hình). Giờ giao chọn theo khung 1 giờ, cả ngày trừ nghỉ trưa 11:00–13:00. Trang Kho có dòng "Cách xử lý một đơn". Phần bố cục mới nằm trong `css/light.css`. Các mục bên dưới mô tả phương án gốc.


Bản này được ghép từ ba phương án nhóm chọn trong Claude Design: 3 (ô lệnh), 4 (mặt cân) và 5 (băng chuyền và khoang xe).

## Ý tưởng
FreshOrder dùng được cho mọi nhà cung cấp rau củ sỉ: tên kho, khung giờ ca đặt hàng, giờ xe xuất kho và danh mục mặt hàng đều do nhà cung cấp tự cài trong trang Kho. Giao diện kể hành trình của bó rau: **vùng trồng sáng đèn → sọt hàng trên băng chuyền → chất lên xe tải → giao tới bếp đúng giờ**. Cảnh đêm phù hợp với ca đặt hàng đêm phổ biến của nhà hàng.

## Bố cục trang Đặt hàng
- **Cảnh đêm vùng trồng rau** (vẽ bằng SVG) làm nền đầu trang: trời sao, trăng, đồi, các dãy nhà kính phát sáng, một xe tải chạy ngang.
- **Ô lệnh ⌘K** ở giữa: gõ "ca chua 20" rồi Enter là thêm 20 kg cà chua vào giỏ. Dùng ↑ ↓ để chọn, có các lệnh như "Đặt lại đơn cũ" và "Đặt hàng ngay". Bấm ⌘K (hoặc Ctrl+K) ở bất kỳ trang nào cũng mở ô lệnh.
- **Hai chế độ xem**, chuyển bằng công tắc:
  - **Băng chuyền** (mặc định): mỗi mặt hàng là một sọt nhựa chạy trên băng chuyền. Giỏ hàng là **khoang xe tải**, mỗi món là một khối rộng theo số kg, cabin chứa tổng tiền và nút Đặt hàng.
  - **Mặt cân**: vòng tròn lớn ở giữa là đồng hồ ca đêm (viền tô theo thời gian đã qua, có chấm "bây giờ"). Các mặt hàng xoay quanh vòng tròn, giỏ hàng là **phiếu cân in ra** từ dưới mặt cân.

## Logo
Ô vuông bo góc màu xanh ngọc, bên trong là chiếc lá có gân hình dấu tích (đơn hàng đã xong) và một vầng trăng khuyết nhỏ (ca đặt hàng đêm). Màn hình đăng nhập chỉ hiện logo và tên app.

## Màu và chữ
| Vai trò | Màu |
|---|---|
| Trời đêm | `#091128` → `#18305a` |
| Màu nhấn (xanh ngọc) | `#2dd4bf` |
| Đèn nhà kính | `#f6c768` |
| Chữ | `#101828` |
| Nền trang | `#eef1f5` |
| Sọt hàng | xanh dương, xanh lá, đỏ như sọt ở chợ |

Font chữ là **Plus Jakarta Sans**, được nhúng sẵn trong thư mục `fonts/` nên trang vẫn hiển thị đúng khi không có mạng.

## Hiệu ứng (đều phản hồi thao tác hoặc rất nhẹ)
- **Cảnh nền:** sao lấp lánh, nhà kính sáng mờ dần lên rồi xuống, xe tải chạy ngang.
- **Băng chuyền:** băng chuyền chạy liên tục, sọt hàng nhấc lên khi rê chuột.
- **Khi thêm hàng:** một chấm màu "bay" từ sọt vào khoang xe hoặc phiếu cân, khối hàng rơi vào xe, tổng tiền chạy số.
- **Mặt cân:** vòng đồng hồ quay tới giờ hiện tại, phiếu cân "in" ra từ trên xuống.
- **Tồn kho:** con số nháy vàng khi nhà hàng khác vừa đặt hàng.
- **Tôn trọng cài đặt máy:** khi máy bật chế độ giảm chuyển động (prefers-reduced-motion), các hiệu ứng tự tắt.
