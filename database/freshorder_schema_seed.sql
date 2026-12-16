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

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) – Bảo mật cấp hàng ở tầng PostgreSQL (NFR-02, AT-01)
-- ============================================================================
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE debt_settlements ENABLE ROW LEVEL SECURITY;

-- Danh mục & Sản phẩm: người dùng đã đăng nhập được đọc; chỉ Admin được ghi
CREATE POLICY rls_categories_read ON categories
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY rls_products_read ON products
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY rls_products_admin_write ON products
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

-- Hồ sơ nhà hàng: chỉ xem/sửa hồ sơ chính mình hoặc Admin
CREATE POLICY rls_restaurants_self_select ON restaurants
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

CREATE POLICY rls_restaurants_self_update ON restaurants
  FOR UPDATE USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

-- Đơn hàng: Nhà hàng chỉ đọc/tạo đơn của chính mình; Admin đọc/cập nhật toàn bộ
CREATE POLICY rls_orders_select ON orders
  FOR SELECT USING (
    restaurant_id IN (SELECT r.restaurant_id FROM restaurants r WHERE r.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

CREATE POLICY rls_orders_insert ON orders
  FOR INSERT WITH CHECK (
    restaurant_id IN (SELECT r.restaurant_id FROM restaurants r WHERE r.user_id = auth.uid())
  );

CREATE POLICY rls_orders_admin_update ON orders
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

-- Chi tiết đơn hàng: kế thừa quyền theo đơn hàng
CREATE POLICY rls_order_items_select ON order_items
  FOR SELECT USING (
    order_id IN (
      SELECT o.order_id FROM orders o
      WHERE o.restaurant_id IN (SELECT r.restaurant_id FROM restaurants r WHERE r.user_id = auth.uid())
    )
    OR EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

-- Nhật ký tồn kho: chỉ Admin NCC được truy xuất
CREATE POLICY rls_inventory_logs_admin ON inventory_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

-- Đối soát công nợ 7 ngày: Nhà hàng xem kỳ của mình; Admin xem và chốt toàn bộ
CREATE POLICY rls_debt_select ON debt_settlements
  FOR SELECT USING (
    restaurant_id IN (SELECT r.restaurant_id FROM restaurants r WHERE r.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

CREATE POLICY rls_debt_admin_write ON debt_settlements
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users u WHERE u.user_id = auth.uid() AND u.role = 'admin')
  );

-- ============================================================================
-- ACID STORED FUNCTION 1: Đặt hàng, khóa tồn kho FOR UPDATE & kiểm tra hạn mức
-- (FR-05, FR-06, FR-09, AT-05, AT-07)
-- ============================================================================
CREATE OR REPLACE FUNCTION place_order_acid(
  p_restaurant_id    UUID,
  p_order_code       VARCHAR(16),
  p_delivery_slot    VARCHAR(32),
  p_delivery_address TEXT,
  p_payment_method   VARCHAR(24),
  p_note             TEXT,
  p_idem_key         VARCHAR(64),
  p_items            JSONB,   -- [{"product_id": 1, "quantity_grams": 5000}, ...]
  p_actor            VARCHAR(120) DEFAULT 'Restaurant'
)
RETURNS UUID LANGUAGE plpgsql AS $$
DECLARE
  v_existing_id UUID;
  v_order_id    UUID;
  v_total_vnd   BIGINT := 0;
  v_credit_lim  BIGINT;
  v_cur_debt    BIGINT;
  v_item        JSONB;
  v_pid         INT;
  v_grams       INT;
  v_price       INT;
  v_stock       INT;
  v_active      BOOLEAN;
  v_line_total  BIGINT;
BEGIN
  -- 1. Idempotency: chống bấm đúp
  IF p_idem_key IS NOT NULL THEN
    SELECT order_id INTO v_existing_id FROM orders WHERE idem_key = p_idem_key;
    IF v_existing_id IS NOT NULL THEN
      RETURN v_existing_id;
    END IF;
  END IF;

  -- 2. Khóa hàng sản phẩm theo thứ tự product_id (chống deadlock) & kiểm tra tồn kho
  FOR v_item IN
    SELECT elem FROM jsonb_array_elements(p_items) elem
    ORDER BY (elem->>'product_id')::INT
  LOOP
    v_pid := (v_item->>'product_id')::INT;
    v_grams := (v_item->>'quantity_grams')::INT;
    IF v_grams < 100 OR v_grams > 500000 THEN
      RAISE EXCEPTION 'Số lượng phải từ 0,1 kg đến 500 kg';
    END IF;

    SELECT wholesale_price, stock_grams, is_active
      INTO v_price, v_stock, v_active
      FROM products WHERE product_id = v_pid FOR UPDATE;

    IF NOT FOUND OR NOT v_active THEN
      RAISE EXCEPTION 'Mặt hàng #% không tồn tại hoặc đã tạm ngưng bán', v_pid;
    END IF;
    IF v_stock < v_grams THEN
      RAISE EXCEPTION 'Hết hàng: mặt hàng #% chỉ còn % g', v_pid, v_stock;
    END IF;

    v_line_total := ROUND((v_grams::NUMERIC * v_price::NUMERIC) / 1000.0);
    v_total_vnd := v_total_vnd + v_line_total;
  END LOOP;

  -- 3. Kiểm tra hạn mức công nợ 7 ngày nếu thanh toán bằng Công nợ
  IF p_payment_method = 'Công nợ' THEN
    SELECT credit_limit INTO v_credit_lim FROM restaurants WHERE restaurant_id = p_restaurant_id FOR UPDATE;
    SELECT COALESCE(SUM(total_vnd), 0) INTO v_cur_debt
      FROM orders
      WHERE restaurant_id = p_restaurant_id
        AND status <> 'Đã hủy'
        AND is_paid = FALSE
        AND payment_method = 'Công nợ'
        AND created_at >= NOW() - INTERVAL '7 days';
    IF v_cur_debt + v_total_vnd > v_credit_lim THEN
      RAISE EXCEPTION 'Vượt hạn mức công nợ 7 ngày (% đ)', v_credit_lim;
    END IF;
  END IF;

  -- 4. Tạo đơn hàng
  INSERT INTO orders(order_code, restaurant_id, status, delivery_slot, delivery_address, note, payment_method, total_vnd, idem_key)
  VALUES (p_order_code, p_restaurant_id, 'Chờ duyệt', p_delivery_slot, p_delivery_address, COALESCE(p_note, ''), p_payment_method, v_total_vnd, p_idem_key)
  RETURNING order_id INTO v_order_id;

  -- 5. Tạo order_items, trừ tồn kho và ghi inventory_logs trong cùng Transaction
  FOR v_item IN
    SELECT elem FROM jsonb_array_elements(p_items) elem
    ORDER BY (elem->>'product_id')::INT
  LOOP
    v_pid := (v_item->>'product_id')::INT;
    v_grams := (v_item->>'quantity_grams')::INT;
    SELECT wholesale_price, stock_grams INTO v_price, v_stock FROM products WHERE product_id = v_pid;
    v_line_total := ROUND((v_grams::NUMERIC * v_price::NUMERIC) / 1000.0);

    INSERT INTO order_items(order_id, product_id, quantity_grams, unit_price_snapshot, line_total_vnd)
    VALUES (v_order_id, v_pid, v_grams, v_price, v_line_total);

    UPDATE products SET stock_grams = stock_grams - v_grams, updated_at = NOW() WHERE product_id = v_pid;

    INSERT INTO inventory_logs(product_id, order_id, change_grams, after_grams, reason, actor)
    VALUES (v_pid, v_order_id, -v_grams, v_stock - v_grams, 'ORDER_LOCK', p_actor);
  END LOOP;

  -- 6. Cập nhật bảng đối soát công nợ 7 ngày nếu thanh toán Công nợ
  IF p_payment_method = 'Công nợ' THEN
    INSERT INTO debt_settlements(restaurant_id, cycle_start, cycle_end, total_debt_vnd, paid_amount_vnd, status)
    VALUES (p_restaurant_id, CURRENT_DATE - 6, CURRENT_DATE, v_total_vnd, 0, 'Chưa thanh toán')
    ON CONFLICT (restaurant_id, cycle_start, cycle_end) DO UPDATE
      SET total_debt_vnd = debt_settlements.total_debt_vnd + EXCLUDED.total_debt_vnd,
          status = CASE
            WHEN debt_settlements.paid_amount_vnd >= debt_settlements.total_debt_vnd + EXCLUDED.total_debt_vnd THEN 'Đã tất toán'
            WHEN debt_settlements.paid_amount_vnd > 0 THEN 'Đã thanh toán một phần'
            ELSE 'Chưa thanh toán'
          END,
          updated_at = NOW();
  END IF;

  RETURN v_order_id;
END;
$$;

-- ============================================================================
-- ACID STORED FUNCTION 2: Hủy đơn & hoàn tồn kho nguyên tử (FR-08, FR-09, AT-07)
-- ============================================================================
CREATE OR REPLACE FUNCTION cancel_order_acid(p_order_id UUID, p_reason TEXT, p_actor VARCHAR(120) DEFAULT 'System')
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
  v_status VARCHAR(24);
  v_item   RECORD;
  v_after  INT;
BEGIN
  SELECT status INTO v_status FROM orders WHERE order_id = p_order_id FOR UPDATE;
  IF v_status IS NULL THEN RAISE EXCEPTION 'Không tìm thấy đơn hàng'; END IF;
  IF v_status IN ('Đã giao', 'Đã hủy') THEN RAISE EXCEPTION 'Không thể hủy đơn ở trạng thái %', v_status; END IF;

  FOR v_item IN SELECT product_id, quantity_grams FROM order_items WHERE order_id = p_order_id ORDER BY product_id LOOP
    UPDATE products SET stock_grams = stock_grams + v_item.quantity_grams, updated_at = NOW()
      WHERE product_id = v_item.product_id
      RETURNING stock_grams INTO v_after;
    INSERT INTO inventory_logs(product_id, order_id, change_grams, after_grams, reason, actor)
      VALUES (v_item.product_id, p_order_id, v_item.quantity_grams, v_after, 'CANCEL_REFUND', p_actor);
  END LOOP;

  UPDATE orders
    SET status = 'Đã hủy', cancel_reason = p_reason, canceled_by = p_actor, canceled_at = NOW()
    WHERE order_id = p_order_id;
END;
$$;

-- ============================================================================
-- ACID STORED FUNCTION 3: Chốt thanh toán & cập nhật công nợ (FR-10, AT-08)
-- ============================================================================
CREATE OR REPLACE FUNCTION settle_order_payment_acid(p_order_id UUID)
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
  v_ord RECORD;
BEGIN
  SELECT order_id, restaurant_id, status, payment_method, is_paid, total_vnd
    INTO v_ord FROM orders WHERE order_id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Không tìm thấy đơn hàng'; END IF;
  IF v_ord.status = 'Đã hủy' THEN RAISE EXCEPTION 'Đơn đã hủy không cần thanh toán'; END IF;
  IF v_ord.is_paid THEN RETURN; END IF;

  UPDATE orders SET is_paid = TRUE WHERE order_id = p_order_id;

  IF v_ord.payment_method = 'Công nợ' THEN
    UPDATE debt_settlements
      SET paid_amount_vnd = paid_amount_vnd + v_ord.total_vnd,
          status = CASE
            WHEN paid_amount_vnd + v_ord.total_vnd >= total_debt_vnd THEN 'Đã tất toán'
            ELSE 'Đã thanh toán một phần'
          END,
          updated_at = NOW()
      WHERE restaurant_id = v_ord.restaurant_id
        AND cycle_end >= CURRENT_DATE - 7;
  END IF;
END;
$$;

-- ============================================================================
-- SEED DATA ĐẦY ĐỦ: 3 Tài khoản, 2 Nhà hàng, 4 Danh mục, 15 SP VietGAP/HACCP,
-- 8 Đơn Pilot (FO-1001..FO-1008), Order Items, Inventory Logs & Debt Settlements
-- ============================================================================
INSERT INTO users (user_id, username, password_hash, role) VALUES
  ('11111111-1111-4111-8111-111111111101', 'nhahang_a', crypt('Fresh@2026', gen_salt('bf')), 'restaurant'),
  ('11111111-1111-4111-8111-111111111102', 'nhahang_b', crypt('Fresh@2026', gen_salt('bf')), 'restaurant'),
  ('11111111-1111-4111-8111-111111111103', 'kho_ncc',   crypt('Kho@2026',   gen_salt('bf')), 'admin')
ON CONFLICT (username) DO NOTHING;

INSERT INTO restaurants (restaurant_id, user_id, name, phone, delivery_address, credit_limit, debt_cycle_days) VALUES
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'Nhà hàng Hương Quê',    '0901 234 561', '128 Nguyễn Đình Chiểu, Quận 3, TP.HCM', 30000000, 7),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102', 'Nhà hàng Bếp Sài Gòn',  '0908 765 432', '45 Lê Thánh Tôn, Quận 1, TP.HCM',       30000000, 7)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO categories (name, display_order) VALUES
  ('Rau lá', 1),
  ('Củ quả', 2),
  ('Nấm', 3),
  ('Thực phẩm sơ chế', 4)
ON CONFLICT (name) DO NOTHING;

INSERT INTO products (category_id, sku, name, unit, origin, wholesale_price, stock_grams) VALUES
  ((SELECT category_id FROM categories WHERE name='Rau lá'),           'FO-P01', 'Cải ngọt',           'kg', 'Củ Chi · VietGAP',     25000, 120000),
  ((SELECT category_id FROM categories WHERE name='Củ quả'),           'FO-P02', 'Cà chua',            'kg', 'Đà Lạt · VietGAP',     22000, 100000),
  ((SELECT category_id FROM categories WHERE name='Rau lá'),           'FO-P03', 'Xà lách Romaine',    'kg', 'Đà Lạt · VietGAP',     38000,  60000),
  ((SELECT category_id FROM categories WHERE name='Củ quả'),           'FO-P04', 'Cà rốt',             'kg', 'Đà Lạt · VietGAP',     18000, 150000),
  ((SELECT category_id FROM categories WHERE name='Củ quả'),           'FO-P05', 'Khoai tây',          'kg', 'Lâm Đồng · VietGAP',   24000, 200000),
  ((SELECT category_id FROM categories WHERE name='Rau lá'),           'FO-P06', 'Bông cải xanh',      'kg', 'Đà Lạt · VietGAP',     45000,  40000),
  ((SELECT category_id FROM categories WHERE name='Củ quả'),           'FO-P07', 'Hành tây',           'kg', 'Đà Lạt · VietGAP',     16000, 180000),
  ((SELECT category_id FROM categories WHERE name='Củ quả'),           'FO-P08', 'Ớt chuông đỏ',       'kg', 'Lâm Đồng · VietGAP',   65000,  30000),
  ((SELECT category_id FROM categories WHERE name='Nấm'),              'FO-P09', 'Nấm đùi gà',         'kg', 'Củ Chi · VietGAP',     70000,  25000),
  ((SELECT category_id FROM categories WHERE name='Củ quả'),           'FO-P10', 'Dưa leo baby',       'kg', 'Miền Tây · VietGAP',   28000,  85000),
  ((SELECT category_id FROM categories WHERE name='Củ quả'),           'FO-P11', 'Đậu que',            'kg', 'Đồng Nai · VietGAP',   30000,  50000),
  ((SELECT category_id FROM categories WHERE name='Rau lá'),           'FO-P12', 'Rau muống',          'kg', 'Hóc Môn · VietGAP',    15000,  90000),
  ((SELECT category_id FROM categories WHERE name='Rau lá'),           'FO-P13', 'Cải bó xôi',         'kg', 'Đà Lạt · VietGAP',     32000,  80000),
  ((SELECT category_id FROM categories WHERE name='Nấm'),              'FO-P14', 'Nấm kim châm tươi',  'kg', 'Củ Chi · VietGAP',     55000,  45000),
  ((SELECT category_id FROM categories WHERE name='Thực phẩm sơ chế'), 'FO-P15', 'Ức gà phi lê tươi',  'kg', 'Đồng Nai · HACCP',     92000,  60000)
ON CONFLICT (sku) DO NOTHING;

-- 8 Đơn hàng thử nghiệm Pilot (FO-1001 .. FO-1008)
INSERT INTO orders (order_id, order_code, restaurant_id, status, delivery_slot, delivery_address, note, payment_method, is_paid, total_vnd, truck_route, created_at) VALUES
  ('33333333-3333-4333-8333-333333331008', 'FO-1008', '22222222-2222-4222-8222-222222222201', 'Chờ duyệt',   '05:00 – 06:00', '128 Nguyễn Đình Chiểu, Quận 3, TP.HCM', 'Giao cổng bếp phía sau, chọn bông cải đều hoa', 'VietQR',  FALSE, 449000, NULL,                                  NOW() - INTERVAL '2 hours'),
  ('33333333-3333-4333-8333-333333331007', 'FO-1007', '22222222-2222-4222-8222-222222222202', 'Đã xác nhận', '05:30 – 06:30', '45 Lê Thánh Tôn, Quận 1, TP.HCM',       'Ức gà đóng túi hút chân không 1 kg/túi',        'COD',     FALSE, 560000, 'Xe lạnh 51D-678.90, tuyến Quận 1',    NOW() - INTERVAL '5 hours'),
  ('33333333-3333-4333-8333-333333331006', 'FO-1006', '22222222-2222-4222-8222-222222222201', 'Đã giao',     '05:00 – 06:00', '128 Nguyễn Đình Chiểu, Quận 3, TP.HCM', 'Kiểm đếm cùng bếp trưởng ca sáng',              'Công nợ', FALSE, 415000, 'Xe lạnh 51C-123.45, tuyến Quận 3',    NOW() - INTERVAL '1 day'),
  ('33333333-3333-4333-8333-333333331005', 'FO-1005', '22222222-2222-4222-8222-222222222202', 'Đã giao',     '05:30 – 06:30', '45 Lê Thánh Tôn, Quận 1, TP.HCM',       '',                                              'Công nợ', FALSE, 420000, 'Xe lạnh 51D-678.90, tuyến Quận 1',    NOW() - INTERVAL '2 days'),
  ('33333333-3333-4333-8333-333333331004', 'FO-1004', '22222222-2222-4222-8222-222222222202', 'Đã giao',     '06:00 – 07:00', '45 Lê Thánh Tôn, Quận 1, TP.HCM',       '',                                              'Công nợ', FALSE, 360000, 'Xe lạnh 51D-678.90, tuyến Quận 1',    NOW() - INTERVAL '3 days'),
  ('33333333-3333-4333-8333-333333331003', 'FO-1003', '22222222-2222-4222-8222-222222222202', 'Đã giao',     '05:30 – 06:30', '45 Lê Thánh Tôn, Quận 1, TP.HCM',       '',                                              'Công nợ', FALSE, 408000, 'Xe lạnh 51D-678.90, tuyến Quận 1',    NOW() - INTERVAL '4 days'),
  ('33333333-3333-4333-8333-333333331002', 'FO-1002', '22222222-2222-4222-8222-222222222201', 'Đã giao',     '05:00 – 06:00', '128 Nguyễn Đình Chiểu, Quận 3, TP.HCM', 'Thực đơn nhập chuẩn định kỳ tuần',              'Công nợ', FALSE, 946000, 'Xe lạnh 51C-123.45, tuyến Quận 3',    NOW() - INTERVAL '5 days'),
  ('33333333-3333-4333-8333-333333331001', 'FO-1001', '22222222-2222-4222-8222-222222222201', 'Đã giao',     '05:00 – 06:00', '128 Nguyễn Đình Chiểu, Quận 3, TP.HCM', '',                                              'VietQR',  TRUE,  462000, 'Xe lạnh 51C-123.45, tuyến Quận 3',    NOW() - INTERVAL '6 days')
ON CONFLICT (order_code) DO NOTHING;

-- Chi tiết đơn hàng (order_items — 19 dòng cho 8 đơn Pilot)
INSERT INTO order_items (order_id, product_id, quantity_grams, unit_price_snapshot, line_total_vnd)
SELECT o.order_id, p.product_id, v.grams, v.price, ROUND((v.grams::NUMERIC * v.price::NUMERIC) / 1000.0)
FROM (VALUES
  ('FO-1008', 'FO-P06',  5000, 45000),
  ('FO-1008', 'FO-P10',  8000, 28000),
  ('FO-1007', 'FO-P13',  6000, 32000),
  ('FO-1007', 'FO-P15',  4000, 92000),
  ('FO-1006', 'FO-P14',  4000, 55000),
  ('FO-1006', 'FO-P08',  3000, 65000),
  ('FO-1005', 'FO-P11',  8000, 30000),
  ('FO-1005', 'FO-P04', 10000, 18000),
  ('FO-1004', 'FO-P09',  3000, 70000),
  ('FO-1004', 'FO-P12', 10000, 15000),
  ('FO-1003', 'FO-P03',  6000, 38000),
  ('FO-1003', 'FO-P06',  4000, 45000),
  ('FO-1002', 'FO-P01', 10000, 24000),
  ('FO-1002', 'FO-P02', 12000, 21000),
  ('FO-1002', 'FO-P04',  8000, 18000),
  ('FO-1002', 'FO-P05', 10000, 23000),
  ('FO-1002', 'FO-P07',  5000, 16000),
  ('FO-1001', 'FO-P01',  8000, 24000),
  ('FO-1001', 'FO-P10', 10000, 27000)
) AS v(order_code, sku, grams, price)
JOIN orders o ON o.order_code = v.order_code
JOIN products p ON p.sku = v.sku
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id AND oi.product_id = p.product_id);

-- Nhật ký biến động tồn kho (inventory_logs)
INSERT INTO inventory_logs (product_id, order_id, change_grams, after_grams, reason, actor, created_at)
SELECT p.product_id, o.order_id, v.chg, v.after_g, 'ORDER_LOCK', v.actor, o.created_at
FROM (VALUES
  ('FO-1008', 'FO-P06', -5000, 40000, 'Nhà hàng Hương Quê'),
  ('FO-1008', 'FO-P10', -8000, 85000, 'Nhà hàng Hương Quê'),
  ('FO-1007', 'FO-P13', -6000, 80000, 'Nhà hàng Bếp Sài Gòn'),
  ('FO-1007', 'FO-P15', -4000, 60000, 'Nhà hàng Bếp Sài Gòn')
) AS v(order_code, sku, chg, after_g, actor)
JOIN orders o ON o.order_code = v.order_code
JOIN products p ON p.sku = v.sku
WHERE NOT EXISTS (SELECT 1 FROM inventory_logs l WHERE l.order_id = o.order_id AND l.product_id = p.product_id);

-- Đối soát công nợ 7 ngày (debt_settlements)
INSERT INTO debt_settlements (restaurant_id, cycle_start, cycle_end, total_debt_vnd, paid_amount_vnd, status) VALUES
  ('22222222-2222-4222-8222-222222222201', CURRENT_DATE - 6, CURRENT_DATE, 1361000, 0, 'Chưa thanh toán'),
  ('22222222-2222-4222-8222-222222222202', CURRENT_DATE - 6, CURRENT_DATE, 1188000, 0, 'Chưa thanh toán')
ON CONFLICT (restaurant_id, cycle_start, cycle_end) DO NOTHING;
