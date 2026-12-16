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
