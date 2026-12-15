<div align="center">

# FreshOrder B2B

**Nền tảng đặt hàng & quản lý đơn thực phẩm sạch B2B cho nhà hàng và nhà cung cấp tại TP. Hồ Chí Minh**

[![Tests](https://img.shields.io/badge/UAT%20Checks-47%2F47%20PASS-10b981?style=flat-square)](tests/uat-checklist.md)
[![Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-0ea5e9?style=flat-square)](#kiến-trúc--cấu-trúc-thư-mục)
[![Database](https://img.shields.io/badge/Schema-PostgreSQL%20%2F%20Supabase%208%20bảng%203NF-7c3aed?style=flat-square)](database/freshorder_schema_seed.sql)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel%20Ready-111827?style=flat-square)](vercel.json)
[![Course](https://img.shields.io/badge/UEH-Quản%20trị%20Dự%20án%20CNTT%20·%20Nhóm%2002-f59e0b?style=flat-square)](#đội-ngũ-phát-triển-nhóm-02)

*Chốt đơn đêm nay, giao tận bếp đúng khung giờ — Xem tồn kho thực trước khi đặt, đặt lại đơn cũ 1 chạm, đối soát công nợ 7 ngày.*

[Tính năng](#-tính-năng-nổi-bật) · [Chạy nhanh](#-hướng-dẫn-chạy-nhanh) · [Tài khoản demo](#-tài-khoản-dùng-thử) · [Kiểm thử UAT](#-kiểm-thử-chất-lượng--kịch-bản-demo-8-phút) · [Triển khai Vercel & Supabase](#-triển-khai-lên-vercel--supabase) · [Nhóm 02](#-đội-ngũ-phát-triển-nhóm-02)

</div>

---

## Giới thiệu dự án

**FreshOrder B2B** là sản phẩm thực hành học phần **Quản trị Dự án Công nghệ Thông tin** (`26C1INF50901602`) tại **Đại học Kinh tế TP. Hồ Chí Minh (UEH)** do **Nhóm 02** thực hiện dưới sự hướng dẫn của **TS. Nguyễn An Tế**.

### Bài toán giải quyết
Trong chuỗi cung ứng nguyên liệu tươi sống cho nhà hàng (F&B) tại TP.HCM, phần lớn đơn hàng B2B vẫn trao đổi thủ công qua tin nhắn Zalo, gọi điện hoặc ghi chú giấy vào ca đêm (`22:00 – 02:00`), dẫn đến:
- Dễ nhầm số lượng, đơn giá, giao thiếu hàng hoặc sót đơn khi bếp đặt vội.
- Không biết tồn kho thực tế của nhà cung cấp trước khi chốt đơn.
- Đối soát công nợ cuối tuần và lập phiếu soạn hàng xuất kho mất nhiều công sức thủ công.

**FreshOrder** số hóa trọn vẹn quy trình đặt sỉ giữa **Nhà hàng** và **Kho nhà cung cấp** với giao diện tối giản, chạy trực tiếp trên trình duyệt (không cần cài đặt), hỗ trợ cả Desktop lẫn Mobile.

---

## ✨ Tính năng nổi bật

### 1. Cổng Nhà hàng (`#login` · `#dangky`)
- **Hướng dẫn 3 bước trực quan** cho người dùng mới (ẩn/mở lại linh hoạt).
- **Danh mục giá sỉ & lọc tiếng Việt không dấu** (`ca chua`, `khoai`, `rau`) chỉ lọc danh sách, tránh bấm nhầm.
- **Kiểm tra dữ liệu chặt chẽ:** nhận số thập phân dấu phẩy (`3,5 kg`), chặn `0`, số âm, `< 0,1 kg`, `> 500 kg` và chặn đặt vượt tồn kho thực.
- **Đặt lại 1 chạm (`AT-04`):** nạp lại đơn cũ theo đơn giá hôm nay; tự động loại món hết hàng và giảm số lượng món không đủ tồn kèm cảnh báo.
- **Checkout 22 khung giờ & 3 hình thức thanh toán:** hỗ trợ đặt 1–3 ngày tới (cả ca đêm `00:00–02:59` giao sáng cùng ngày), nghỉ trưa `11:00–13:00`, hỗ trợ **VietQR**, **COD** và **Công nợ 7 ngày**, chống bấm đúp bằng `idemKey`.
- **Theo dõi đơn & Hủy hoàn kho:** thanh tiến trình 4 bước, nút **Xem mã QR** cho đơn VietQR chưa thu, tự hủy khi đơn còn *Chờ duyệt* (tự động hoàn kho).

### 2. Cổng Kho Nhà cung cấp (`#ncc`)
- **Dải hướng dẫn 4 bước xử lý đơn:** `1. Duyệt đơn → 2. Xuất kho, giao đi → 3. Báo đã giao → 4. Xác nhận đã thu tiền`.
- **Quản lý mặt hàng & giá sỉ:** thêm mặt hàng mới, sửa giá (`25.500` hiểu là `25.500 đ/kg`), cập nhật tồn kho (`0`, `0,0`) đồng bộ tức thời sang tab Nhà hàng qua `BroadcastChannel`.
- **Phiếu xuất kho in được (A4):** tự tổng hợp tổng kg cần soạn theo mặt hàng và danh sách đơn theo ngày giao.
- **Nhật ký kho (`inventory_logs`) & Xuất CSV:** ghi đủ mọi biến động `ORDER_LOCK`, `CANCEL_REFUND`, `ADJUST` và xuất file CSV UTF-8 làm minh chứng kiểm thử.
- **Đối soát công nợ chu kỳ 7 ngày:** tự động cộng đối chiếu từng đơn theo từng nhà hàng, cách ly bảo mật chống Stored XSS.

---

## 🏗 Kiến trúc & Cấu trúc thư mục

Ứng dụng được viết bằng **HTML5, CSS3 và JavaScript thuần (Zero-Dependency)**, tách module rõ ràng theo 5 thành viên, nhúng sẵn bộ font **Plus Jakarta Sans** để chạy ổn định ngay cả khi mất mạng.

```text
freshorder-b2b/
├── index.html                           # Khung ứng dụng, 2 cổng đăng nhập & nạp module
├── manifest.webmanifest                 # Cấu hình PWA cho mobile
├── vercel.json                          # Cấu hình deploy Vercel (cleanUrls, cache font, security headers)
├── README.md · DESIGN.md                # Tài liệu giới thiệu & đặc tả thiết kế giao diện
├── .github/PULL_REQUEST_TEMPLATE.md     # Mẫu Pull Request chuẩn nhóm
├── css/                                 # tokens.css, fonts.css, auth.css, style.css, orders.css, light.css
├── fonts/                               # 15 tệp font Plus Jakarta Sans .woff2 ngoại tuyến (SIL OFL)
├── database/                            # 01_schema_3nf.sql, 02_rls_policies.sql, 03_acid_rpcs.sql, 04_seed_data.sql
├── docs/                                # 01_SYSTEM_ARCHITECTURE, 02_DATABASE_AND_WORKFLOWS, 03_UI_UX_BLUEPRINT, 04_TEST_CASES, order-lifecycle, INSTALL
├── js/
│   ├── core/                            # utils.js, validators.js, seed.js, db.js, api.js (Backend & ACID/RLS)
│   ├── ui/scene.js                      # Cảnh đêm vùng trồng rau vẽ bằng SVG
│   ├── app/                             # state.js, auth.js, router.js (Đăng nhập 2 cổng & phân quyền)
│   ├── shop/                            # catalog.js, cart.js (Đặt hàng sỉ, tìm không dấu & giỏ hàng)
│   ├── orders/                          # meta.js, vietqr.js, checkout.js, reorder.js, cancel.js, list.js
│   └── admin/                           # picking.js, console.js (Kho NCC, Phiếu xuất kho A4 & CSV)
└── tests/
    ├── uat-suite.html                   # Trang chạy tự động 8 kịch bản AT-01 → AT-08 trên trình duyệt
    └── uat-checklist.md                 # Biên bản kiểm thử tự động 47/47 PASS (Desktop & Mobile)
```

---

## 🚀 Hướng dẫn chạy nhanh

Không cần cài Node.js, Python hay bất kỳ gói phụ thuộc nào:

- **Cách 1 (Khuyên dùng — dùng VS Code):**
  1. Clone kho mã nguồn:
     ```bash
     git clone https://github.com/freshorder-b2b/freshorder-b2b.git
     cd freshorder-b2b
     ```
  2. Mở thư mục bằng **VS Code**, cài extension **Live Server**, nhấp chuột phải vào `index.html` → chọn **Open with Live Server**.
- **Cách 2 (Mở trực tiếp):** Nhấp đúp vào tệp `index.html` bằng Chrome hoặc Edge.

---

## 🔑 Tài khoản dùng thử

| Cổng đăng nhập | Vai trò | Tài khoản | Mật khẩu |
| :--- | :--- | :---: | :---: |
| **Nhà hàng** (`#login`) | Nhà hàng Hương Quê | `nhahang_a` | `Fresh@2026` |
| **Nhà hàng** (`#login`) | Nhà hàng Bếp Sài Gòn | `nhahang_b` | `Fresh@2026` |
| **Kho NCC** (`#ncc`) | Thủ kho nhà cung cấp | `kho_ncc` | `Kho@2026` |

> Bạn cũng có thể bấm **Tạo tài khoản nhà hàng** (`#dangky`) để tự đăng ký tài khoản nhà hàng mới (mật khẩu ≥ 8 ký tự gồm chữ và số). Tài khoản Kho chỉ do nhà cung cấp cấp riêng.

---

## ✅ Kiểm thử chất lượng & Kịch bản demo (8 phút)

Toàn bộ **8 kịch bản chấp nhận UAT (`AT-01 → AT-08`)** đã được kiểm thử tự động trên trình duyệt Chrome (Desktop `1366×900` & Mobile `390×844`) với kết quả **47/47 ĐẠT, 0 lỗi JavaScript** — xem chi tiết tại [tests/uat-checklist.md](tests/uat-checklist.md).

1. **AT-01 (1'):** Đăng nhập `nhahang_a`: chỉ thấy *Đặt hàng* và *Đơn của tôi*. Thử đăng nhập nhầm cổng hoặc gõ thẳng `#admin` → bị chặn và đưa về `#shop`.
2. **AT-02, AT-03 (1'):** Nhập `3,5` ở *Cải ngọt* → giỏ ra `87.500 đ`; nhập `0` bị chặn. Gõ `khoai` vào ô tìm kiếm để lọc *Khoai tây* (không tự thêm vào giỏ).
3. **AT-05 & Realtime (2'):** Mở tab 2 đăng nhập `kho_ncc`. Ở tab 1 đặt `20 kg` *Cà chua*, chọn khung `14:00–15:00`, thanh toán *VietQR* hoặc *COD*. Tab 2 lập tức thấy đơn mới và tồn *Cà chua* giảm `100 → 80 kg`.
4. **AT-07 (2'):** Ở tab nhà hàng bấm **Hủy đơn** → tồn hoàn lại `100 kg`. Mở tab **Nhật ký kho** xem 2 dòng `ORDER_LOCK −20 kg` và `CANCEL_REFUND +20 kg`.
5. **AT-06 (1'):** Ở Kho duyệt đơn → *Xuất kho, giao đi* → *Báo đã giao* → *Xác nhận đã thu*. Thử **Từ chối** không ghi lý do để thấy bị chặn.
6. **AT-04 (1'):** Ở Kho đặt tồn *Cà chua* về `0`, ở nhà hàng bấm **Đặt lại đơn này** trên `FO-1002`: *Cà chua* tự bị loại kèm cảnh báo, các món khác nạp theo giá hôm nay.
7. **Kết thúc:** Lọc đơn theo ngày giao → **In phiếu xuất kho** → **Xuất nhật ký kiểm thử (CSV)** → bấm **Khôi phục dữ liệu mẫu** để đặt lại dữ liệu sạch.

---

## ☁️ Triển khai lên Vercel & Supabase

- **Vercel (Hosting HTTPS `.vercel.app`):** Vào [vercel.com/new](https://vercel.com/new) → Import repo `freshorder-b2b/freshorder-b2b` → Framework Preset: **Other** → bấm **Deploy** (`vercel.json` đã cấu hình sẵn).
- **Supabase (CSDL PostgreSQL 8 bảng 3NF):** Vào **Supabase → SQL Editor → New Query**, chạy tệp [database/freshorder_schema_seed.sql](database/freshorder_schema_seed.sql) để khởi tạo đủ 8 bảng, RLS Policies và 3 hàm ACID (`place_order_acid`, `cancel_order_acid`, `settle_order_payment_acid`).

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

> **Ghi chú trung thực học thuật:** Bản web chạy trực tiếp trong kho mã nguồn này là **Web Prototype chạy trên trình duyệt** (`localStorage` + `BroadcastChannel`, mã QR minh họa) mô phỏng đúng logic nghiệp vụ của kiến trúc mục tiêu Next.js + Supabase trong báo cáo. Lược đồ PostgreSQL 8 bảng chuẩn 3NF + RLS + ACID thực tế được cung cấp đầy đủ tại `database/freshorder_schema_seed.sql`.
