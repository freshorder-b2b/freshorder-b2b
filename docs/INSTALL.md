# Hướng dẫn Cài đặt & Triển khai Nhanh

Phụ trách: **Phạm Tuấn Đạt** (`@td22042006` — PM / BA Lead)

## 1. Chạy cục bộ (không cần cài thư viện)
- **VS Code Live Server:** mở thư mục dự án → chuột phải `index.html` → **Open with Live Server**.
- **Mở trực tiếp:** nhấp đúp `index.html` bằng Chrome hoặc Edge.

## 2. Kiểm thử tự động UAT
- Mở `tests/uat-suite.html` trên trình duyệt để chạy tự động toàn bộ kịch bản `AT-01 → AT-08`.

## 3. Triển khai Vercel & Supabase
- **Vercel:** Import repo GitHub `freshorder-b2b/freshorder-b2b` → Framework Preset: **Other** → **Deploy** (`vercel.json` đã cấu hình sẵn).
- **Supabase:** Chạy tệp `database/freshorder_schema_seed.sql` trong **Supabase SQL Editor**.
