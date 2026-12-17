# Ma trận Truy vết Yêu cầu (RTM) – FreshOrder B2B

Tài liệu đối chiếu 1-1 giữa 10 yêu cầu chức năng (`FR-01` → `FR-10`), 3 yêu cầu phi chức năng (`NFR-01` → `NFR-03`), mô-đun mã nguồn thực tế trong kho `freshorder-b2b/freshorder-b2b` và 8 kịch bản kiểm thử chấp nhận (`AT-01` → `AT-08`).

| Mã YC | Mô tả tóm tắt | Mô-đun mã nguồn | Kịch bản kiểm thử | Trạng thái |
|---|---|---|---|---|
| **FR-01** | Đăng nhập tách 2 cổng (Nhà hàng / Kho NCC), tự đăng ký, cách ly dữ liệu | `js/app/auth.js`, `js/core/api.js`, `database/02_rls_policies.sql` | `AT-01` | ĐẠT |
| **FR-02** | Duyệt 12 mặt hàng nông sản VietGAP, lọc 4 nhóm, tìm kiếm không dấu | `js/shop/catalog.js`, `js/core/validators.js`, `js/core/seed.js` | `AT-02` | ĐẠT |
| **FR-03** | Thêm giỏ hàng số thập phân (`3,5 kg`), kiểm tra biên (`> 0`, `<= 500 kg`) | `js/shop/cart.js`, `js/core/validators.js` | `AT-03` | ĐẠT |
| **FR-04** | Đặt lại đơn cũ 1 chạm (`1-Click Re-order`), bỏ món hết / giảm món thiếu tồn | `js/orders/reorder.js`, `js/core/api.js` | `AT-04` | ĐẠT |
| **FR-05** | Chọn ngày & 22 khung giờ giao (trừ nghỉ trưa `11:00–13:00`), ca đêm `00:00–02:59` | `js/orders/checkout.js`, `js/core/seed.js` | `AT-05` | ĐẠT |
| **FR-06** | Thanh toán COD / Công nợ 7 ngày / VietQR SVG minh họa + chống bấm đúp `idemKey` | `js/orders/vietqr.js`, `js/orders/checkout.js`, `js/core/api.js` | `AT-05` | ĐẠT |
| **FR-07** | Kho NCC cập nhật giá sỉ (`25.500`) và tồn kho (`0,0`) theo thời gian thực | `js/admin/console.js`, `js/core/api.js` | `AT-06` | ĐẠT |
| **FR-08** | Vòng đời đơn 5 trạng thái (`Chờ duyệt` → `Đã xác nhận` → `Đang giao` → `Đã giao` / `Đã hủy`) | `js/orders/meta.js`, `js/orders/list.js`, `js/admin/console.js` | `AT-06` | ĐẠT |
| **FR-09** | Hủy/từ chối đơn (lý do `>= 3` ký tự), hoàn tồn kho ACID đúng 1 lần & nhật ký kho | `js/orders/cancel.js`, `js/core/api.js`, `database/03_acid_rpcs.sql` | `AT-07` | ĐẠT |
| **FR-10** | Đối soát công nợ 7 ngày theo nhà hàng, in Phiếu xuất kho A4 & xuất CSV UTF-8 BOM | `js/admin/picking.js`, `js/admin/console.js` | `AT-08` | ĐẠT |
| **NFR-01** | Tải nhanh < 2s, font tiếng Việt offline (15 `.woff2`), giao diện ca đêm & Mobile | `fonts/*`, `css/{fonts,tokens,style,light}.css`, `manifest.webmanifest` | `AT-02`, `AT-03` | ĐẠT |
| **NFR-02** | Bảo mật phân quyền, chống Stored XSS (`FO.esc`), đặc tả RLS PostgreSQL | `js/core/utils.js`, `database/02_rls_policies.sql` | `AT-01`, XSS Audit | ĐẠT |
| **NFR-03** | Đồng bộ đa tab thời gian thực `BroadcastChannel` + `syncLatest()`, sẵn sàng Vercel | `js/core/db.js`, `vercel.json` | E2E 48/48 | ĐẠT |

## Nghiệm thu phân hệ Đặt hàng & Thanh toán (M4 – 17/12)
- Xác nhận **FR-04, FR-05, FR-06, FR-08, FR-09** hoạt động thông suốt trên bản ghép cuối `main`.
- Đã đối soát hiển thị mã VietQR (mặc định `Chưa thanh toán`), nút **Xem mã QR** trong `Đơn của tôi`, cảnh báo thiếu tồn khi **Đặt lại 1 chạm** và hoàn tồn kho đúng 1 lần khi hủy đơn.
