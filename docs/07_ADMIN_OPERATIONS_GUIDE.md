# Hướng dẫn Vận hành Cổng Kho Nhà cung cấp (Admin NCC SOP)

Phụ trách: **Trịnh Minh Đạt (`@mdattrnh`)**

## 1. Đăng nhập Cổng Kho NCC
- Chọn **Kho nhà cung cấp** tại màn hình khởi đầu (hoặc truy cập `#ncc`).
- Tài khoản mẫu: `kho_ncc` / `Kho@2026`.

## 2. Quy trình xử lý trên 5 tab nghiệp vụ
1. **Tab `Đơn ca này`:**
   - Lọc đơn theo ngày giao hàng (`Tất cả ngày` hoặc chọn từng ngày cụ thể).
   - Xử lý đơn theo đúng chuỗi 4 bước: **1. Duyệt đơn** → **2. Xuất kho, giao đi** → **3. Báo đã giao** → **4. Xác nhận đã thu tiền**.
   - Nếu cần từ chối đơn ở trạng thái `Chờ duyệt`, bắt buộc nhập lý do tối thiểu 3 ký tự; hệ thống tự động hoàn tồn kho đúng 1 lần và ghi nhật ký `CANCEL_REFUND`.
   - Bấm **In phiếu xuất kho** để mở bản tổng hợp khối lượng cần soạn khổ A4 (tự loại trừ đơn đã hủy).
2. **Tab `Mặt hàng và giá sỉ`:**
   - Cập nhật đơn giá sỉ (hỗ trợ `25.500`) và tồn kho (hỗ trợ `0,0` khi tạm hết hàng); thay đổi đồng bộ tức thời sang tab Nhà hàng qua `BroadcastChannel`.
3. **Tab `Nhật ký kho`:**
   - Tra cứu đầy đủ các bản ghi biến động tồn kho (`ORDER_LOCK`, `CANCEL_REFUND`, cập nhật thủ công) kèm thời gian và mã đơn liên kết.
4. **Tab `Công nợ`:**
   - Đối soát tổng công nợ chu kỳ 7 ngày theo từng nhà hàng (`Nhà hàng Hương Quê`, `Nhà hàng Bếp Sài Gòn`), kiểm tra khớp cộng từng đơn và xuất bảng kê **CSV UTF-8 BOM** mở chuẩn tiếng Việt trên Microsoft Excel.
5. **Tab `Cài đặt`:**
   - Điều chỉnh khung giờ mở/chốt ca đặt hàng đêm (`22:00 – 02:00`) và sử dụng nút **Khôi phục dữ liệu mẫu** sau mỗi lượt trình diễn thử nghiệm.
