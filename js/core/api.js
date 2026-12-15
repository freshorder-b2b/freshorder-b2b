/* =========================================================
   API mô phỏng (thay cho Supabase RPC / REST)
   ========================================================= */
FO.createApi = function (db, opts = {}) {
  const [lo, hi] = opts.latency || [250, 650];
  const lat = () => FO.sleep(FO.rand(lo, hi));
  const S = () => db.state;
  const C = FO.core;
  const perf = (name, t0, status) => {
    if (opts.noPerf) return;
    S().perf.push({ name, ms: Math.round(performance.now() - t0), status, at: Date.now() });
    if (S().perf.length > 300) S().perf.splice(0, S().perf.length - 300);
  };

  /* Nhật ký tồn kho – tương đương bảng inventory_logs, ghi trong cùng giao dịch */
  const log = (p, change, reason, orderId, by) => {
    S().logs.unshift({ at: new Date().toISOString(), productId: p.id, name: p.name, change, after: p.stock, reason, orderId: orderId || null, by });
    if (S().logs.length > 500) S().logs.length = 500;
  };
  const findOrder = (id) => S().orders.find((x) => x.id === id);
  const syncLatest = () => { if (typeof db.load === 'function') db.load(); };

  const api = {
    /* Đăng ký tài khoản nhà hàng mới (tự phục vụ). Tài khoản nhà cung cấp không đăng ký công khai. */
    async register(input) {
      const t0 = performance.now();
      await lat();
      syncLatest();
      const name = String(input.name || '').trim();
      const phone = String(input.phone || '').replace(/[\s.-]/g, '');
      const address = String(input.address || '').trim();
      const username = String(input.username || '').trim().toLowerCase();
      const pw = String(input.password || '');
      if (name.length < 3) return { status: 400, error: 'Nhập tên nhà hàng (ít nhất 3 ký tự).' };
      if (!/^(0|\+84)\d{9,10}$/.test(phone)) return { status: 400, error: 'Số điện thoại chưa đúng, ví dụ 0901234567.' };
      if (address.length < 8) return { status: 400, error: 'Nhập địa chỉ giao hàng đầy đủ.' };
      if (!/^[a-z0-9_]{4,20}$/.test(username)) return { status: 400, error: 'Tên đăng nhập 4–20 ký tự, chỉ gồm chữ không dấu, số và dấu gạch dưới.' };
      if (S().users.some((u) => u.username === username)) return { status: 409, error: 'Tên đăng nhập này đã có người dùng. Chọn tên khác.' };
      if (pw.length < 8 || !/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return { status: 400, error: 'Mật khẩu từ 8 ký tự, có cả chữ và số.' };
      if (pw !== input.password2) return { status: 400, error: 'Hai lần nhập mật khẩu chưa khớp.' };
      const rid = 'r' + Date.now().toString(36);
      S().restaurants[rid] = name;
      const user = { username, password: pw, role: 'restaurant', restaurantId: rid, name, phone, address };
      S().users.push(user);
      perf('register', t0, 201);
      db.commit();
      const { password: _, ...pub } = user;
      return { status: 201, user: pub };
    },

    /* portal: 'restaurant' (trang nhà hàng) hoặc 'admin' (trang Kho). Bỏ trống = chấp nhận mọi loại. */
    async login(username, password, portal) {
      const t0 = performance.now();
      await lat();
      const u = S().users.find((x) => x.username === String(username).trim().toLowerCase());
      if (!u || u.password !== password) { perf('login', t0, 401); return { status: 401, error: 'Sai tên đăng nhập hoặc mật khẩu' }; }
      if (portal && u.role !== portal) { perf('login', t0, 403); return { status: 403, wrongPortal: true, role: u.role }; }
      perf('login', t0, 200);
      const { password: _, ...pub } = u;
      return { status: 200, user: pub, ms: Math.round(performance.now() - t0) };
    },

    canAccess(user, area) {
      if (!user) return false;
      if (area === 'admin') return user.role === 'admin';
      if (area === 'shop' || area === 'orders') return user.role === 'restaurant';
      return true;
    },

    /* RLS: nhà hàng chỉ thấy đơn của mình; admin NCC thấy tất cả.
       filterRestaurantId mô phỏng truy vấn ?restaurant_id=eq.xxx  */
    async listOrders(user, filterRestaurantId, { rls = true } = {}) {
      await lat();
      let rows = S().orders;
      if (filterRestaurantId) rows = rows.filter((o) => o.restaurantId === filterRestaurantId);
      if (rls && user.role !== 'admin') rows = rows.filter((o) => o.restaurantId === user.restaurantId);
      return { status: 200, data: FO.clone(rows) };
    },

    /* Đặt hàng – tương đương RPC place_order() trong 1 transaction:
       1) idempotency key  2) kiểm tra  3) trừ tồn có điều kiện (atomic) */
    async placeOrder(user, { items, idemKey, payment = 'VietQR', slot, deliveryDate }) {
      const t0 = performance.now();
      await lat();
      syncLatest();
      // ---- từ đây là khối đồng bộ = 1 transaction nguyên tử ----
      const s = S();
      if (!user || user.role !== 'restaurant') return { status: 403, error: 'Không có quyền đặt hàng' };
      if (idemKey && s.idem[idemKey]) {
        const prev = s.orders.find((o) => o.id === s.idem[idemKey]);
        perf('place_order', t0, 200);
        return { status: 200, replay: true, order: FO.clone(prev) };
      }
      if (!items || !items.length) return { status: 400, error: 'Giỏ hàng trống' };
      if (!['VietQR', 'COD', 'Công nợ'].includes(payment)) return { status: 400, error: 'Hình thức thanh toán không hợp lệ' };
      if (!FO.SLOTS.includes(slot)) return { status: 400, error: 'Chọn khung giờ giao hàng' };
      const todayKey = FO.dateKey(Date.now());
      const minDate = FO.minDeliveryDate();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(deliveryDate || '')) || deliveryDate < minDate) {
        return { status: 400, error: minDate === todayKey ? 'Ngày giao không hợp lệ' : 'Ngày giao phải sau hôm nay' };
      }
      if (deliveryDate === todayKey && parseInt(String(slot).slice(0, 2), 10) < new Date().getHours() + 2) {
        return { status: 400, error: 'Khung giờ sáng nay phải cách hiện tại ít nhất 2 giờ' };
      }
      const lines = [];
      for (const it of items) {
        const p = s.products.find((x) => x.id === it.productId);
        if (!p) return { status: 400, error: 'Mặt hàng không tồn tại' };
        const q = C.parseQty(it.grams / 1000);
        if (!q.ok) return { status: 400, error: `${p.name}: ${q.error}` };
        lines.push({ p, grams: it.grams });
      }
      const short = lines.find((l) => l.p.stock < l.grams);
      if (short) {
        perf('place_order', t0, 409);
        return { status: 409, error: `Hết hàng: ${short.p.name} chỉ còn ${FO.fmtKg(short.p.stock)}` };
      }
      lines.forEach((l) => (l.p.stock -= l.grams)); // UPDATE ... SET stock = stock - qty WHERE stock >= qty
      s.seq += 1;
      lines.forEach((l) => log(l.p, -l.grams, 'ORDER_LOCK', 'FO-' + s.seq, user.username));
      const order = {
        id: 'FO-' + s.seq,
        restaurantId: user.restaurantId,
        status: 'Chờ duyệt',
        payment,
        paid: false,
        slot,
        deliveryDate,
        createdAt: new Date().toISOString(),
        truck: null,
        items: lines.map((l) => ({ productId: l.p.id, name: l.p.name, grams: l.grams, price: l.p.price })),
      };
      s.orders.unshift(order);
      if (idemKey) s.idem[idemKey] = order.id;
      perf('place_order', t0, 201);
      db.commit();
      return { status: 201, order: FO.clone(order), ms: Math.round(performance.now() - t0) };
    },

    async approveOrder(user, orderId) {
      const t0 = performance.now();
      await lat();
      syncLatest();
      if (!user || user.role !== 'admin') return { status: 403, error: 'Chỉ Admin NCC được duyệt đơn' };
      const o = S().orders.find((x) => x.id === orderId);
      if (!o) return { status: 404, error: 'Không tìm thấy đơn' };
      if (o.status !== 'Chờ duyệt') return { status: 409, error: 'Đơn đã được xử lý' };
      const trucks = { r1: 'Xe 51C-123.45, tuyến Quận 1', r2: 'Xe 51D-678.90, tuyến Quận 3' };
      o.status = 'Đã xác nhận';
      o.truck = trucks[o.restaurantId] || 'Xe 51C-555.55, tuyến chung';
      perf('approve', t0, 200);
      db.commit();
      return { status: 200, order: FO.clone(o) };
    },

    /* Xuất kho: Đã xác nhận -> Đang giao */
    async startDelivery(user, orderId) {
      await lat();
      syncLatest();
      if (!user || user.role !== 'admin') return { status: 403, error: 'Không có quyền' };
      const o = findOrder(orderId);
      if (!o) return { status: 404, error: 'Không tìm thấy đơn' };
      if (o.status !== 'Đã xác nhận') return { status: 409, error: 'Chỉ xuất kho đơn đã xác nhận' };
      o.status = 'Đang giao';
      db.commit();
      return { status: 200, order: FO.clone(o) };
    },

    /* Đang giao -> Đã giao */
    async markDelivered(user, orderId) {
      await lat();
      syncLatest();
      if (!user || user.role !== 'admin') return { status: 403, error: 'Không có quyền' };
      const o = findOrder(orderId);
      if (!o) return { status: 404, error: 'Không tìm thấy đơn' };
      if (o.status !== 'Đang giao') return { status: 409, error: 'Chỉ báo đã giao cho đơn đang giao' };
      o.status = 'Đã giao';
      if (o.payment === 'COD' && !o.paid) o.codDue = true;
      db.commit();
      return { status: 200, order: FO.clone(o) };
    },

    /* Hủy đơn + hoàn tồn kho trong cùng giao dịch.
       Nhà hàng: chỉ đơn của mình, khi còn Chờ duyệt. Kho: từ chối khi Chờ duyệt hoặc Đã xác nhận, bắt buộc lý do. */
    async cancelOrder(user, orderId, reason) {
      const t0 = performance.now();
      await lat();
      syncLatest();
      if (!user) return { status: 401, error: 'Chưa đăng nhập' };
      const o = findOrder(orderId);
      if (!o || (user.role !== 'admin' && o.restaurantId !== user.restaurantId)) return { status: 404, error: 'Không tìm thấy đơn' };
      if (o.status === 'Đã hủy') { perf('cancel', t0, 409); return { status: 409, error: `Đơn ${o.id} đã hủy trước đó, không hoàn kho lần hai` }; }
      const allowed = user.role === 'admin' ? ['Chờ duyệt', 'Đã xác nhận'] : ['Chờ duyệt'];
      if (!allowed.includes(o.status)) {
        perf('cancel', t0, 409);
        return { status: 409, error: user.role === 'admin' ? 'Đơn đã xuất kho, không thể hủy' : 'Kho đã duyệt đơn, liên hệ nhà cung cấp để hủy' };
      }
      const why = String(reason || '').trim();
      if (user.role === 'admin' && why.length < 3) return { status: 400, error: 'Nhập lý do từ chối (ít nhất 3 ký tự)' };
      o.items.forEach((it) => {
        const p = S().products.find((x) => x.id === it.productId);
        if (p) { p.stock += it.grams; log(p, it.grams, 'CANCEL_REFUND', o.id, user.username); }
      });
      o.status = 'Đã hủy';
      o.cancelReason = why || 'Nhà hàng tự hủy';
      o.cancelledBy = user.role === 'admin' ? 'Kho' : 'Nhà hàng';
      o.truck = null;
      perf('cancel', t0, 200);
      db.commit();
      return { status: 200, order: FO.clone(o) };
    },

    /* Kho xác nhận đã nhận tiền (VietQR đối chiếu sao kê, COD tài xế nộp lại, công nợ cuối chu kỳ) */
    async markPaid(user, orderId) {
      await lat();
      syncLatest();
      if (!user || user.role !== 'admin') return { status: 403, error: 'Chỉ kho xác nhận thanh toán' };
      const o = findOrder(orderId);
      if (!o) return { status: 404, error: 'Không tìm thấy đơn' };
      if (o.status === 'Đã hủy') return { status: 409, error: 'Đơn đã hủy' };
      if (o.paid) return { status: 409, error: 'Đơn đã được xác nhận thanh toán' };
      o.paid = true;
      o.paidAt = new Date().toISOString();
      o.codDue = false;
      db.commit();
      return { status: 200, order: FO.clone(o) };
    },

    async updatePrice(user, productId, raw) {
      await lat();
      syncLatest();
      if (!user || user.role !== 'admin') return { status: 403, error: 'Không có quyền' };
      const r = C.parsePrice(raw);
      if (!r.ok) return { status: 400, error: r.error };
      const p = S().products.find((x) => x.id === productId);
      if (!p) return { status: 404, error: 'Không tìm thấy mặt hàng' };
      p.price = r.price;
      db.commit();
      return { status: 200, product: FO.clone(p) };
    },

    /* Cài đặt của nhà cung cấp: tên đơn vị và khung giờ ca đặt hàng */
    async updateSettings(user, input) {
      await lat();
      syncLatest();
      if (!user || user.role !== 'admin') return { status: 403, error: 'Chỉ nhà cung cấp được đổi cài đặt' };
      const t = /^([01]\d|2[0-3]):[0-5]\d$/;
      const supplier = String(input.supplier || '').trim();
      if (!supplier) return { status: 400, error: 'Nhập tên nhà cung cấp hoặc kho' };
      for (const k of ['open', 'close', 'depart', 'deliver'])
        if (!t.test(String(input[k] || ''))) return { status: 400, error: 'Giờ phải theo dạng HH:MM, ví dụ 22:00' };
      if (input.open === input.close) return { status: 400, error: 'Giờ mở và giờ chốt đơn phải khác nhau' };
      S().settings = { supplier, open: input.open, close: input.close, depart: input.depart, deliver: input.deliver };
      db.commit();
      return { status: 200, settings: FO.clone(S().settings) };
    },

    /* Thêm mặt hàng mới vào bảng giá */
    async addProduct(user, input) {
      await lat();
      syncLatest();
      if (!user || user.role !== 'admin') return { status: 403, error: 'Chỉ nhà cung cấp được thêm mặt hàng' };
      const name = String(input.name || '').trim();
      if (name.length < 2) return { status: 400, error: 'Nhập tên mặt hàng' };
      if (S().products.some((p) => C.normalize(p.name) === C.normalize(name))) return { status: 409, error: 'Mặt hàng này đã có trong bảng giá' };
      const pr = C.parsePrice(input.price);
      if (!pr.ok) return { status: 400, error: pr.error };
      const st = C.parseQty(input.stock);
      if (!st.ok) return { status: 400, error: 'Tồn kho: ' + st.error };
      const palette = ['#4f9a3c', '#e0463a', '#f08a24', '#7cb342', '#c9a25e', '#2f7d3b', '#a68a64', '#e0364f', '#3f8f5a'];
      const n = S().products.length;
      const p = { id: 'p' + (Date.now() % 1e8), name, cat: String(input.cat || 'Khác').trim() || 'Khác', origin: String(input.origin || '').trim(), color: palette[n % palette.length], price: pr.price, stock: st.grams };
      S().products.push(p);
      log(p, p.stock, 'ADJUST', null, user.username);
      db.commit();
      return { status: 201, product: FO.clone(p) };
    },

    async setStock(user, productId, raw) {
      await lat();
      syncLatest();
      if (!user || user.role !== 'admin') return { status: 403, error: 'Không có quyền' };
      const isZero = /^0([.,]0{1,3})?$/.test(String(raw ?? '').trim());
      const r = C.parseQty(raw);
      if (!r.ok && !isZero) return { status: 400, error: r.error };
      const p = S().products.find((x) => x.id === productId);
      if (!p) return { status: 404, error: 'Không tìm thấy mặt hàng' };
      const before = p.stock;
      p.stock = isZero ? 0 : r.grams;
      if (p.stock !== before) log(p, p.stock - before, 'ADJUST', null, user.username);
      db.commit();
      return { status: 200, product: FO.clone(p) };
    },

    /* Đặt lại nhanh 1-Click: nạp lại các món với GIÁ MỚI NHẤT */
    async reorder(user, orderId) {
      const t0 = performance.now();
      await lat();
      const o = S().orders.find((x) => x.id === orderId && x.restaurantId === user.restaurantId);
      if (!o) return { status: 404, error: 'Không tìm thấy đơn' };
      const items = [];
      const skipped = [];
      o.items.forEach((it) => {
        const p = S().products.find((x) => x.id === it.productId);
        if (!p) { skipped.push(`${it.name} (ngừng kinh doanh)`); return; }
        if (p.stock < 100) { skipped.push(`${p.name} (hết hàng)`); return; }
        let grams = it.grams;
        if (p.stock < grams) { grams = Math.floor(p.stock / 100) * 100; skipped.push(`${p.name} (chỉ còn ${FO.fmtKg(p.stock)}, đã giảm số lượng)`); }
        items.push({ productId: p.id, grams, price: p.price, oldPrice: it.price, name: p.name });
      });
      return { status: 200, items, skipped, ms: Math.round(performance.now() - t0) };
    },

    /* Công nợ gối đầu chu kỳ 7 ngày */
    async debtReport(user, restaurantId, days = 7) {
      await lat();
      if (user.role !== 'admin' && user.restaurantId !== restaurantId) return { status: 403, error: 'Không có quyền' };
      const since = Date.now() - days * 86400000;
      const rows = S().orders.filter(
        (o) => o.restaurantId === restaurantId && !o.paid && o.payment === 'Công nợ' && o.status !== 'Đã hủy' && new Date(o.createdAt).getTime() >= since
      );
      return {
        status: 200,
        orders: FO.clone(rows),
        total: rows.reduce((s, o) => s + FO.orderTotal(o), 0),
      };
    },
  };
  return api;
};
