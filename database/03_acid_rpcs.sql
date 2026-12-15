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
