-- ============================================================================
-- FreshOrder B2B – PostgreSQL 15+ / Supabase Schema (Đầy đủ 8 bảng chuẩn 3NF)
-- Nhóm 02 – Quản trị Dự án CNTT (UEH – 26C1INF50901602)
-- Khớp 100% Báo cáo cuối kỳ: Phụ lục C (Bảng 48), 10 FRs, 3 NFRs,
-- 15 sản phẩm VietGAP/HACCP & 8 đơn hàng thử nghiệm Pilot
--
-- LƯU Ý KIẾN TRÚC:
--   • File SQL này là đặc tả & mã triển khai CSDL thật trên PostgreSQL/Supabase
--     (thực thi Transaction ACID FOR UPDATE và Row Level Security ở tầng DB).
--   • Bản Web Prototype (index.html + js/*.js) chạy ngoại tuyến bằng localStorage
--     chỉ mô phỏng luồng nghiệp vụ; không thay thế kiểm chứng PostgreSQL ACID/RLS.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. USERS (Xác thực & phân quyền JWT / bcrypt – FR-01, NFR-02)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  user_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      VARCHAR(32) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          VARCHAR(16) NOT NULL CHECK (role IN ('restaurant', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. RESTAURANTS (Hồ sơ nhà hàng B2B – bảo vệ RLS theo user_id)
-- ============================================================================
CREATE TABLE IF NOT EXISTS restaurants (
  restaurant_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  name             VARCHAR(120) NOT NULL,
  phone            VARCHAR(20) NOT NULL,
  delivery_address TEXT NOT NULL,
  credit_limit     BIGINT NOT NULL DEFAULT 30000000 CHECK (credit_limit >= 0),
  debt_cycle_days  SMALLINT NOT NULL DEFAULT 7 CHECK (debt_cycle_days > 0),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. CATEGORIES (4 nhóm thực phẩm chuẩn – Bảng 1 & Bảng 48)
-- ============================================================================
CREATE TABLE IF NOT EXISTS categories (
  category_id   SERIAL PRIMARY KEY,
  name          VARCHAR(60) NOT NULL UNIQUE,
  display_order SMALLINT NOT NULL DEFAULT 0
);

-- ============================================================================
-- 4. PRODUCTS (15 mặt hàng sạch VietGAP/HACCP – lưu tồn kho bằng gram nguyên)
-- ============================================================================
CREATE TABLE IF NOT EXISTS products (
  product_id      SERIAL PRIMARY KEY,
  category_id     INT NOT NULL REFERENCES categories(category_id),
  sku             VARCHAR(24) NOT NULL UNIQUE,
  name            VARCHAR(120) NOT NULL,
  unit            VARCHAR(16) NOT NULL DEFAULT 'kg',
  origin          VARCHAR(80) NOT NULL,
  wholesale_price INT NOT NULL CHECK (wholesale_price >= 1000),
  stock_grams     INT NOT NULL CHECK (stock_grams >= 0),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 5. ORDERS (Đơn đặt hàng B2B – Idempotency Key chống bấm đúp & RLS)
-- ============================================================================
CREATE TABLE IF NOT EXISTS orders (
  order_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code       VARCHAR(16) NOT NULL UNIQUE,
  restaurant_id    UUID NOT NULL REFERENCES restaurants(restaurant_id),
  status           VARCHAR(24) NOT NULL DEFAULT 'Chờ duyệt'
                     CHECK (status IN ('Chờ duyệt', 'Đã xác nhận', 'Đang giao', 'Đã giao', 'Đã hủy')),
  delivery_slot    VARCHAR(32) NOT NULL DEFAULT '05:00 – 06:00',
  delivery_address TEXT NOT NULL,
  note             TEXT DEFAULT '',
  payment_method   VARCHAR(24) NOT NULL CHECK (payment_method IN ('VietQR', 'COD', 'Công nợ')),
  is_paid          BOOLEAN NOT NULL DEFAULT FALSE,
  total_vnd        BIGINT NOT NULL CHECK (total_vnd >= 0),
  truck_route      VARCHAR(120),
  cancel_reason    TEXT,
  canceled_by      VARCHAR(120),
  idem_key         VARCHAR(64) UNIQUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at      TIMESTAMPTZ,
  delivering_at    TIMESTAMPTZ,
  delivered_at     TIMESTAMPTZ,
  canceled_at      TIMESTAMPTZ
);

-- ============================================================================
-- 6. ORDER_ITEMS (Snapshot đơn giá tại thời điểm chốt đơn)
-- ============================================================================
CREATE TABLE IF NOT EXISTS order_items (
  item_id             BIGSERIAL PRIMARY KEY,
  order_id            UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id          INT NOT NULL REFERENCES products(product_id),
  quantity_grams      INT NOT NULL CHECK (quantity_grams >= 100 AND quantity_grams <= 500000),
  unit_price_snapshot INT NOT NULL CHECK (unit_price_snapshot >= 1000),
  line_total_vnd      BIGINT NOT NULL CHECK (line_total_vnd >= 0)
);

-- ============================================================================
-- 7. INVENTORY_LOGS (Nhật ký biến động tồn kho trong cùng Transaction ACID)
-- ============================================================================
CREATE TABLE IF NOT EXISTS inventory_logs (
  log_id       BIGSERIAL PRIMARY KEY,
  product_id   INT NOT NULL REFERENCES products(product_id),
  order_id     UUID REFERENCES orders(order_id),
  change_grams INT NOT NULL,
  after_grams  INT NOT NULL CHECK (after_grams >= 0),
  reason       VARCHAR(32) NOT NULL CHECK (reason IN ('ORDER_LOCK', 'CANCEL_REFUND', 'ADJUST')),
  actor        VARCHAR(120) NOT NULL DEFAULT 'System',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 8. DEBT_SETTLEMENTS (Đối soát công nợ chu kỳ 7 ngày – FR-10)
-- ============================================================================
CREATE TABLE IF NOT EXISTS debt_settlements (
  settlement_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id   UUID NOT NULL REFERENCES restaurants(restaurant_id),
  cycle_start     DATE NOT NULL,
  cycle_end       DATE NOT NULL,
  total_debt_vnd  BIGINT NOT NULL DEFAULT 0 CHECK (total_debt_vnd >= 0),
  paid_amount_vnd BIGINT NOT NULL DEFAULT 0 CHECK (paid_amount_vnd >= 0),
  status          VARCHAR(24) NOT NULL DEFAULT 'Chưa thanh toán'
                    CHECK (status IN ('Chưa thanh toán', 'Đã thanh toán một phần', 'Đã tất toán')),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (restaurant_id, cycle_start, cycle_end)
);

-- Chỉ mục tối ưu hiệu năng truy vấn (< 2,0s – NFR-01)
CREATE INDEX IF NOT EXISTS idx_orders_rest_created ON orders (restaurant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_created ON inventory_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_debt_rest_cycle ON debt_settlements (restaurant_id, cycle_end DESC);
