<div align="center">

# FreshOrder B2B

**Nền tảng đặt hàng & quản lý đơn thực phẩm sạch B2B cho nhà hàng và nhà cung cấp tại TP. Hồ Chí Minh**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel%20HTTPS-111827?style=flat-square&logo=vercel)](https://freshorder-b2b-s7zm.vercel.app)
[![Tests](https://img.shields.io/badge/UAT%20%26%20E2E-8%2F8%20UAT%20%C2%B7%2048%2F48%20E2E%20PASS-10b981?style=flat-square)](https://freshorder-b2b-s7zm.vercel.app/tests/uat-suite)
[![Database](https://img.shields.io/badge/Supabase-PostgreSQL%2015%2B%20%C2%B7%208%20b%E1%BA%A3ng%203NF%20%2B%20RLS-3ecf8e?style=flat-square&logo=supabase)](database/01_schema_3nf.sql)
[![Release](https://img.shields.io/badge/Release-v1.0.0-2563eb?style=flat-square)](https://github.com/freshorder-b2b/freshorder-b2b/releases/tag/v1.0.0)
[![Course](https://img.shields.io/badge/UEH-Qu%E1%BA%A3n%20tr%E1%BB%8B%20D%E1%BB%B1%20%C3%A1n%20CNTT%20%C2%B7%20Nh%C3%B3m%2002-f59e0b?style=flat-square)](#đội-ngũ-phát-triển-nhóm-02)

*Chốt đơn đêm nay, giao tận bếp đúng khung giờ — Xem tồn kho thực trước khi đặt, đặt lại đơn cũ 1 chạm, đối soát công nợ 7 ngày.*

**[🌐 Mở Live Demo (Vercel)](https://freshorder-b2b-s7zm.vercel.app)** · **[✅ Chạy UAT trực tuyến (8/8)](https://freshorder-b2b-s7zm.vercel.app/tests/uat-suite)** · **[📦 Release v1.0.0](https://github.com/freshorder-b2b/freshorder-b2b/releases/tag/v1.0.0)**

[Phát hành v1.0.0](#-trạng-thái-phát-hành-v100-1712) · [Tính năng](#-tính-năng-nổi-bật) · [Chạy nhanh](#-hướng-dẫn-chạy-nhanh) · [Tài khoản demo](#-tài-khoản-dùng-thử) · [Kiểm thử UAT](#-kiểm-thử-chất-lượng--kịch-bản-demo-8-phút) · [Nhóm 02](#-đội-ngũ-phát-triển-nhóm-02)

</div>

---

## 🚀 Trạng thái phát hành v1.0.0 (17/12)

- **Live Demo (Vercel HTTPS):** https://freshorder-b2b-s7zm.vercel.app
- **Bộ kiểm thử chấp nhận UAT trực tuyến:** https://freshorder-b2b-s7zm.vercel.app/tests/uat-suite (`8/8 KỊCH BẢN ĐẠT (100%)`)
- **Backend Cloud (Supabase PostgreSQL 15+ · Region Singapore):** `https://sykmorflqduaaiuvdvkz.supabase.co` (Supabase Auth JWT, Row Level Security trên toàn bộ 8 bảng 3NF, 4 hàm giao dịch nguyên tử ACID RPC và đồng bộ đa thiết bị)
- **Kiểm thử tự động:** `tests/uat-suite.html` đạt **`8/8 KỊCH BẢN ĐẠT (100%)`** (`AT-01` → `AT-08`) · Kiểm thử tích hợp bảo mật E2E trên Chrome (Desktop & Mobile) đạt **`48/48 PASS · 0 lỗi JavaScript`**.
- **Bản phát hành GitHub Release:** [`v1.0.0`](https://github.com/freshorder-b2b/freshorder-b2b/releases/tag/v1.0.0)
- **Tiến độ GitHub Project #4:** Hoàn tất toàn bộ các cột mốc **M1 → M4** theo đúng vai trò 5 thành viên Nhóm 02 UEH ITPM.

| Cột mốc | Ngày | Trọng tâm bàn giao | Trạng thái |
| :---: | :---: | :--- | :---: |
| **M1** | 14/12 | Khởi tạo dự án, kiến trúc hệ thống, lược đồ CSDL 8 bảng 3NF, nền tảng giao diện & bộ font ngoại tuyến | ✅ Hoàn tất |
| **M2** | 15/12 | Phân hệ Cổng Nhà hàng (`#shop`, `#orders`), Đặt lại 1 chạm, VietQR/COD/Công nợ, Quản trị Kho NCC (`#admin`) | ✅ Hoàn tất |
| **M3** | 16/12 | Hoàn thiện bộ lọc không dấu, tải trọng xe lạnh 500 kg, in phiếu xuất kho A4 kèm QR, sao lưu JSON & tích hợp toàn trình | ✅ Hoàn tất |
| **M4** | 17/12 | Kết nối trực tiếp Supabase PostgreSQL Live, triển khai HTTPS Vercel, kiểm thử UAT 8/8, E2E 48/48 & phát hành `v1.0.0` | ✅ Hoàn tất |

---

## Giới thiệu dự án

**FreshOrder B2B** là sản phẩm thực hành học phần **Quản trị Dự án Công nghệ Thông tin** (`26C1INF50901602`) tại **Đại học Kinh tế TP. Hồ Chí Minh (UEH)** do **Nhóm 02** thực hiện dưới sự hướng dẫn của **TS. Nguyễn An Tế**.

### Bài toán giải quyết
Trong chuỗi cung ứng nguyên liệu tươi sống cho nhà hàng (F&B) tại TP.HCM, phần lớn đơn hàng B2B vẫn trao đổi thủ công qua tin nhắn Zalo, gọi điện hoặc ghi chú giấy vào ca đêm (`22:00 – 02:00`), dẫn đến:
- Dễ nhầm số lượng, đơn giá, giao thiếu hàng hoặc sót đơn khi bếp đặt vội.
- Không biết tồn kho thực tế của nhà cung cấp trước khi chốt đơn.
- Đối soát công nợ cuối tuần và lập phiếu soạn hàng xuất kho mất nhiều công sức thủ công.

**FreshOrder** số hóa trọn vẹn quy trình đặt sỉ giữa **Nhà hàng** và **Kho nhà cung cấp** trên nền tảng Web kết nối **Supabase PostgreSQL 15+**, chạy mượt trên cả Desktop lẫn Mobile và tự động có chế độ dự phòng ngoại tuyến (`localStorage`) khi mở cục bộ.

---

## ✨ Tính năng nổi bật

### 1. Cổng Nhà hàng (`#login` · `#dangky`)
- **Hướng dẫn 3 bước trực quan** cho người dùng mới (ẩn/mở lại linh hoạt) kèm huy hiệu trạng thái **`Supabase Live`** / **`Offline Demo`**.
- **Danh mục 15 nông sản chuẩn VietGAP/HACCP** (4 nhóm: *Rau lá, Củ quả, Nấm, Thực phẩm sơ chế*) kèm lọc tiếng Việt không dấu (`cai ngot`, `khoai`, `nam kim cham`).
- **Kiểm tra dữ liệu & tải trọng xe lạnh (`AT-03`):** nhận số thập phân dấu phẩy (`3,5 kg`), thanh theo dõi tải trọng xe lạnh `kg / 500 kg`, chặn `0`, số âm, `< 0,1 kg`, `> 500 kg/mặt hàng` và chặn đặt vượt tồn kho thực.
- **Đặt lại 1 chạm (`AT-04`):** nút **Đặt lại nhanh 1 chạm** ngay đầu trang nạp lại đơn cũ theo đơn giá hôm nay; tự động loại món hết hàng và giảm số lượng món không đủ tồn kèm cảnh báo.
- **Checkout 23 khung giờ (gồm khung sáng sớm `05:30–06:30`) & 3 hình thức thanh toán:** hỗ trợ đặt 1–3 ngày tới, **VietQR** (MB Bank minh họa), **COD** và **Công nợ 7 ngày**, chống bấm đúp bằng `idemKey`.
- **Theo dõi đơn & Hủy hoàn kho nguyên tử (`AT-07`):** thanh tiến trình 4 bước, nút **Xem mã QR** cho đơn VietQR chưa thu, tự hủy khi đơn còn *Chờ duyệt* (hoàn tồn kho nguyên tử trong giao dịch ACID).

### 2. Cổng Kho Nhà cung cấp (`#ncc`)
- **Dải hướng dẫn 4 bước xử lý đơn:** `1. Duyệt đơn → 2. Xuất kho, giao đi → 3. Báo đã giao → 4. Xác nhận đã thu tiền`.
- **Quản lý mặt hàng & giá sỉ:** thêm mặt hàng mới, sửa giá (`25.500` hiểu là `25.500 đ/kg`), cập nhật tồn kho NCC linh hoạt **`0 – 100.000 kg`** (100 tấn) qua hàm `parseStock()`, đồng bộ trực tiếp lên Supabase và tức thời giữa các tab.
- **Phiếu xuất kho in được (A4 kèm mã QR):** tự tổng hợp tổng kg cần soạn theo mặt hàng, gán mã QR truy xuất nhanh và danh sách đơn theo ngày giao.
- **Nhật ký kho (`inventory_logs`), Xuất CSV & Sao lưu JSON (Snapshot):** ghi đủ mọi biến động `ORDER_LOCK`, `CANCEL_REFUND`, `ADJUST`, xuất báo cáo CSV UTF-8 và sao lưu toàn bộ trạng thái kho ra tệp `.json`.
- **Đối soát công nợ chu kỳ 7 ngày:** tự động cộng đối chiếu từng đơn theo từng nhà hàng, cách ly dữ liệu nghiêm ngặt bằng PostgreSQL RLS và chống Stored XSS.

---

## 🏗 Kiến trúc & Cấu trúc thư mục

Ứng dụng gồm **65 tệp** viết bằng **HTML5, CSS3 và Vanilla JavaScript (ES6+ Zero-Dependency)** kết nối trực tiếp **Supabase PostgreSQL 15+ (REST/Auth/RPC)**, tách module sạch theo 5 thành viên, nhúng sẵn bộ font **Plus Jakarta Sans** để chạy ổn định ngay cả khi mất mạng.

```text
freshorder-b2b/
├── index.html                           # Khung ứng dụng, 2 cổng đăng nhập & nạp module
├── manifest.webmanifest                 # Cấu hình PWA cho mobile
├── vercel.json                          # Cấu hình deploy Vercel (cleanUrls, cache font, security headers)
├── README.md · DESIGN.md                # Tài liệu giới thiệu, phát hành v1.0.0 & đặc tả UI/UX
├── .github/PULL_REQUEST_TEMPLATE.md     # Mẫu Pull Request chuẩn nhóm
├── css/                                 # tokens.css, fonts.css, auth.css, style.css, orders.css, light.css
├── fonts/                               # 15 tệp font Plus Jakarta Sans .woff2 ngoại tuyến (SIL OFL)
├── database/                            # 01_schema_3nf.sql, 02_rls_policies.sql, 03_acid_rpcs.sql, 04_seed_data.sql
├── docs/                                # 01_SYSTEM_ARCHITECTURE, 02_DATABASE_AND_WORKFLOWS, 03_UI_UX_BLUEPRINT, 04_TEST_CASES, order-lifecycle, INSTALL
├── js/
│   ├── core/                            # utils.js, validators.js (parseQty/parseStock), seed.js, db.js (Supabase + fallback), api.js
│   ├── ui/scene.js                      # Cảnh đêm vùng trồng rau vẽ bằng SVG
│   ├── app/                             # state.js, auth.js, router.js (Đăng nhập 2 cổng, phân quyền & Live Sync)
│   ├── shop/                            # catalog.js, cart.js (Đặt hàng sỉ, tìm không dấu & thanh tải trọng 500 kg)
│   ├── orders/                          # meta.js, vietqr.js, checkout.js, reorder.js, cancel.js, list.js
│   └── admin/                           # picking.js, console.js (Kho NCC, Phiếu xuất kho A4 kèm QR, CSV & JSON)
└── tests/
    ├── uat-suite.html                   # Trang chạy tự động 8 kịch bản AT-01 → AT-08 trên trình duyệt
    ├── uat-checklist.md                 # Biên bản kiểm thử tự động UAT & E2E (Desktop & Mobile)
    ├── edge-cases-matrix.md             # Ma trận kiểm thử trường hợp biên (Boundary / Concurrency)
    └── security-xss-cases.md            # Kiểm thử an toàn thông tin (RLS / Stored XSS / Cross-portal)
```

---

## 🚀 Hướng dẫn chạy nhanh

- **Cách 1 (Khuyên dùng — Bản chạy trực tuyến Full-stack Vercel + Supabase):**
  - Mở trực tiếp: **https://freshorder-b2b-s7zm.vercel.app**
  - Chạy bộ kiểm thử UAT trực tuyến: **https://freshorder-b2b-s7zm.vercel.app/tests/uat-suite**
- **Cách 2 (Chạy cục bộ trên máy không cần cài Node.js/Python):**
  1. Clone kho mã nguồn:
     ```bash
     git clone https://github.com/freshorder-b2b/freshorder-b2b.git
     cd freshorder-b2b
     ```
  2. Mở thư mục bằng **VS Code** → cài **Live Server** → chuột phải `index.html` → **Open with Live Server** (hoặc nhấp đúp trực tiếp `index.html` bằng Chrome/Edge để chạy chế độ dự phòng ngoại tuyến).

---

## 🔑 Tài khoản dùng thử

| Cổng đăng nhập | Vai trò | Tài khoản | Mật khẩu |
| :--- | :--- | :---: | :---: |
| **Nhà hàng** (`#login`) | Nhà hàng Hương Quê | `nhahang_a` | `Fresh@2026` |
| **Nhà hàng** (`#login`) | Nhà hàng Bếp Sài Gòn | `nhahang_b` | `Fresh@2026` |
| **Kho NCC** (`#ncc`) | Thủ kho nhà cung cấp | `kho_ncc` | `Kho@2026` |

> Bạn cũng có thể bấm **Tạo tài khoản nhà hàng** (`#dangky`) để tự đăng ký tài khoản nhà hàng mới trên Supabase Auth (mật khẩu ≥ 8 ký tự gồm chữ và số). Tài khoản Kho chỉ do nhà cung cấp cấp riêng.

---

## ✅ Kiểm thử chất lượng & Kịch bản demo (8 phút)

Toàn bộ **8 kịch bản chấp nhận UAT (`AT-01 → AT-08`)** đạt **`8/8 (100%)`** tại [tests/uat-suite.html](https://freshorder-b2b-s7zm.vercel.app/tests/uat-suite) và **48/48 kiểm thử tích hợp & bảo mật E2E** trên trình duyệt Chrome (Desktop `1366×900` & Mobile `390×844`) đều **ĐẠT, 0 lỗi JavaScript** — xem chi tiết tại [tests/uat-checklist.md](tests/uat-checklist.md).

1. **AT-01 (1'):** Đăng nhập `nhahang_a`: chỉ thấy *Đặt hàng* và *Đơn của tôi*. Thử đăng nhập nhầm cổng hoặc gõ thẳng `#admin` → bị chặn `403` và đưa về `#shop`.
2. **AT-02, AT-03 (1'):** Nhập `3,5` ở *Cải ngọt* → giỏ ra `87.500 đ`; nhập `0` hoặc `501 kg` bị chặn. Gõ `cai ngot` / `khoai` vào ô tìm kiếm để lọc không dấu.
3. **AT-05 & Supabase Live Sync (2'):** Mở tab 2 (hoặc điện thoại khác) đăng nhập `kho_ncc`. Ở tab 1 đặt `20 kg` *Cà chua*, chọn khung `05:30–06:30` hoặc `14:00–15:00`, thanh toán *VietQR* / *COD*. Tab 2 tự động nhận đơn mới từ PostgreSQL và tồn *Cà chua* giảm thực tế.
4. **AT-07 (2'):** Ở tab nhà hàng bấm **Hủy đơn** → RPC `cancel_order_acid` hoàn kho nguyên tử. Mở tab **Nhật ký kho** xem 2 dòng `ORDER_LOCK` và `CANCEL_REFUND`.
5. **AT-06 (1'):** Ở Kho duyệt đơn → *Xuất kho, giao đi* → *Báo đã giao* → *Xác nhận đã thu*. Thử **Từ chối** không ghi lý do để thấy bị chặn.
6. **AT-04 (1'):** Ở Kho đặt tồn *Cà chua* về `0`, ở nhà hàng bấm **Đặt lại nhanh 1 chạm**: *Cà chua* tự bị loại kèm cảnh báo, các món khác nạp theo giá hôm nay.
7. **Kết thúc:** Lọc đơn theo ngày giao → **In phiếu xuất kho A4 kèm QR** → **Xuất nhật ký kiểm thử (CSV)** → **Sao lưu JSON**.

---

## ☁️ Triển khai trên Vercel & Supabase

- **Vercel (Hosting HTTPS tự động từ nhánh `main`):** Đã kết nối trực tiếp kho `freshorder-b2b/freshorder-b2b` tại **https://freshorder-b2b-s7zm.vercel.app** (`vercel.json` bật `cleanUrls`, cache bộ font `.woff2` và security headers).
- **Supabase (CSDL PostgreSQL 15+ · Region Singapore):** Đã khởi tạo dự án `freshorder-b2b` (`https://sykmorflqduaaiuvdvkz.supabase.co`) với 4 tệp SQL chuẩn trong thư mục `database/`:
  1. [`database/01_schema_3nf.sql`](database/01_schema_3nf.sql) — 8 bảng chuẩn 3NF + ràng buộc toàn vẹn
  2. [`database/02_rls_policies.sql`](database/02_rls_policies.sql) — Chính sách Row Level Security (`REVOKE anon`, `TO authenticated`)
  3. [`database/03_acid_rpcs.sql`](database/03_acid_rpcs.sql) — Các hàm giao dịch nguyên tử `FOR UPDATE` (`place_order_acid`, `cancel_order_acid`, `settle_order_payment_acid`, `admin_adjust_product_acid`)
  4. [`database/04_seed_data.sql`](database/04_seed_data.sql) — Dữ liệu mẫu 15 mặt hàng VietGAP/HACCP & đơn hàng

---

## 👥 Đội ngũ phát triển (Nhóm 02)

| STT | Thành viên | MSSV | GitHub | Vai trò (Báo cáo) | Nhánh Git Flow (Bảng 46c) |
| :-: | :--- | :---: | :--- | :--- | :--- |
| 1 | **Phạm Tuấn Đạt** | `31241025206` | [@td22042006](https://github.com/td22042006) | Quản lý Dự án (PM) kiêm BA Lead | `main`, `develop` (`feature/pm-docs-release`) |
| 2 | **Trương Thành Đạt** | `31241024873` | [@datweb07](https://github.com/datweb07) | Kỹ sư Backend Lead & Kiến trúc sư CSDL | `feature/backend-db-vercel` |
| 3 | **Lý Minh Đạt** | `31241022041` | [@AnhDatGiaSu2006](https://github.com/AnhDatGiaSu2006) | Kỹ sư Frontend B2B Portal 1 (Auth, Catalog, Cart) | `feature/fe-b2b-portal` |
| 4 | **Nguyễn Thành Đạt** | `31241028286` | [@nguyenDat0909](https://github.com/nguyenDat0909) | Kỹ sư Frontend B2B Portal 2 (Checkout, COD/VietQR) | `feature/fe-checkout-orders` |
| 5 | **Trịnh Minh Đạt** | `31241022341` | [@mdattrnh](https://github.com/mdattrnh) | Kỹ sư Frontend Admin NCC kiêm Lead QA/QC | `feature/admin-ncc-uat` |

---

> **Ghi chú trung thực học thuật:** Sản phẩm triển khai trực tuyến trên **Vercel** kết nối trực tiếp **Supabase PostgreSQL 15+** (Auth JWT thật, RLS thật và giao dịch ACID thật) cùng chế độ dự phòng ngoại tuyến `localStorage` + `BroadcastChannel` khi mở `index.html` cục bộ. Phần mã VietQR hiển thị ở mức minh họa chuẩn EMV/VietQR (không tự động trừ tiền thật từ ngân hàng) đúng phạm vi học phần.
