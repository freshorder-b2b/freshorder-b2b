# 02. Cơ sở dữ liệu 8 bảng 3NF & Luồng khóa tồn kho ACID

Phụ trách: **Trương Thành Đạt** (`@datweb07` — Backend Lead & DB Architect)

## 1. Cấu trúc 8 bảng chuẩn 3NF (Bảng 48 báo cáo)
1. `users` — tài khoản và vai trò (`restaurant` / `admin`)
2. `restaurants` — thông tin nhà hàng đối tác, địa chỉ giao, hạn mức công nợ 7 ngày
3. `categories` — phân nhóm mặt hàng
4. `products` — danh mục giá sỉ và tồn kho lưu bằng **số nguyên gram (`stock_grams >= 0`)**
5. `orders` — đơn hàng, khung giờ giao, trạng thái 5 bước, `idem_key` chống đặt trùng
6. `order_items` — chi tiết dòng đơn kèm `unit_price_snapshot` (bảo toàn đơn giá lịch sử)
7. `inventory_logs` — nhật ký biến động tồn (`ORDER_LOCK`, `CANCEL_REFUND`, `ADJUST`)
8. `debt_settlements` — đối soát công nợ định kỳ 7 ngày

## 2. Thứ tự nạp lên Supabase SQL Editor
Chạy tuần tự 4 tệp trong `database/` (hoặc chạy trực tiếp tệp gộp `freshorder_schema_seed.sql`):
1. `database/01_schema_3nf.sql`
2. `database/02_rls_policies.sql`
3. `database/03_acid_rpcs.sql`
4. `database/04_seed_data.sql`
