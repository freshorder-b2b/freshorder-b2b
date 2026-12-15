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
