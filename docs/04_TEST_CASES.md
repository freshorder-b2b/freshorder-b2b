# 04. Kế hoạch Kiểm thử & Nghiệm thu UAT (AT-01 → AT-08)

Phụ trách: **Trịnh Minh Đạt** (`@mdattrnh` — Admin NCC & Lead QA/QC)

- Mở trực tiếp `tests/uat-suite.html` trên trình duyệt để chạy tự động toàn bộ bộ kiểm thử đơn vị (Unit Test), kiểm thử tích hợp API (Sandbox) và 8 kịch bản chấp nhận `AT-01 → AT-08`.
- Xem bảng kết quả nghiệm thu chi tiết (`47/47 PASS`, `0` lỗi JavaScript trên Chrome Desktop `1366×900` & Mobile `390×844`) tại `tests/uat-checklist.md`.

## Kết luận nghiệm thu QA/QC cuối kỳ (M4 – 17/12)
- **Bộ kiểm thử tự động (`tests/uat-suite.html`):** Đạt **8/8 kịch bản (100%)** từ `AT-01` đến `AT-08`, không phát sinh lỗi JavaScript Console.
- **Kiểm thử an toàn & vận hành (`#admin`):** Chống Stored XSS an toàn trên toàn bộ 5 tab Kho NCC (`FO.esc()`): mã độc trong tên nhà hàng hiển thị dạng văn bản, `xssFired = false`. Phiếu xuất kho có nút In A4; nhật ký xuất CSV kèm BOM UTF-8 để Excel đọc đúng tiếng Việt.
- **Kết luận QA:** Đủ điều kiện bàn giao và phát hành phiên bản `v1.0.0`.
