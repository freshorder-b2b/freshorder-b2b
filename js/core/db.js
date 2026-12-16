/* =========================================================
   "Cơ sở dữ liệu" – Supabase PostgreSQL (Online) + localStorage/BroadcastChannel (Offline Fallback)
   ========================================================= */
FO.SUPABASE = {
  url: 'https://sykmorflqduaaiuvdvkz.supabase.co',
  key: 'sb_publishable_ConVl9nx6unUYF4-s6iXMw_ITcgEUr8',
};

FO.cloud = (function () {
  const TOK_KEY = 'fo_sb_token';
  const PALETTE = ['#4f9a3c', '#e0463a', '#7cb342', '#f08a24', '#c9a25e', '#2f7d3b', '#a68a64', '#e0364f', '#8d6e63', '#3f8f5a', '#4a9b4e', '#2e8b57', '#2b7a4b', '#b59a7a', '#d98c5f'];
  let lastSig = '';
  let inFlight = null;

  const isEnabled = () =>
    typeof location !== 'undefined' &&
    (location.protocol === 'https:' || location.protocol === 'http:') &&
    typeof fetch === 'function' &&
    (typeof navigator === 'undefined' || navigator.onLine !== false);

  const getToken = () => { try { return sessionStorage.getItem(TOK_KEY) || ''; } catch (e) { return ''; } };
  const setToken = (t) => { try { if (t) sessionStorage.setItem(TOK_KEY, t); else sessionStorage.removeItem(TOK_KEY); } catch (e) {} };

  async function req(path, { method = 'GET', body, token, prefer } = {}) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 9000) : null;
    const hdrs = { apikey: FO.SUPABASE.key, 'Content-Type': 'application/json' };
    const tok = token !== undefined ? token : getToken();
    if (tok) hdrs.Authorization = 'Bearer ' + tok;
    if (prefer) hdrs.Prefer = prefer;
    try {
      const res = await fetch(FO.SUPABASE.url + path, {
        method,
        headers: hdrs,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: ctrl ? ctrl.signal : undefined,
      });
      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
      return { ok: res.ok, status: res.status, data };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function signIn(username, password) {
    const uname = String(username || '').trim().toLowerCase();
    const email = uname.includes('@') ? uname : `${uname}@freshorder.vn`;
    const r = await req('/auth/v1/token?grant_type=password', {
      method: 'POST',
      token: '',
      body: { email, password },
    });
    if (!r.ok || !r.data || !r.data.access_token) {
      return { ok: false, status: r.status || 401, error: 'Sai tên đăng nhập hoặc mật khẩu' };
    }
    const tok = r.data.access_token;
    const uid = r.data.user.id;
    const [uRes, rRes] = await Promise.all([
      req(`/rest/v1/users?user_id=eq.${encodeURIComponent(uid)}&select=user_id,username,role`, { token: tok }),
      req(`/rest/v1/restaurants?user_id=eq.${encodeURIComponent(uid)}&select=restaurant_id,name,phone,delivery_address`, { token: tok }),
    ]);
    const uRow = Array.isArray(uRes.data) ? uRes.data[0] : null;
    const restRow = Array.isArray(rRes.data) ? rRes.data[0] : null;
    if (!uRow) return { ok: false, status: 403, error: 'Tài khoản chưa có hồ sơ hệ thống' };
    const user = {
      uid,
      username: uRow.username,
      role: uRow.role,
      restaurantId: restRow ? restRow.restaurant_id : null,
      name: restRow ? restRow.name : 'Kho FreshOrder',
      phone: restRow ? restRow.phone : '',
      address: restRow ? restRow.delivery_address : '',
      cloud: true,
    };
    return { ok: true, token: tok, user };
  }

  async function signUp(input) {
    const uname = String(input.username || '').trim().toLowerCase();
    const email = `${uname}@freshorder.vn`;
    const r = await req('/auth/v1/signup', {
      method: 'POST',
      token: '',
      body: { email, password: input.password },
    });
    if (!r.ok || !r.data || !r.data.access_token) {
      const msg = (r.data && (r.data.msg || r.data.error_description || r.data.message)) || 'Không thể đăng ký trên Supabase';
      if (/already|exists/i.test(msg)) return { ok: false, status: 409, error: 'Tên đăng nhập này đã có người dùng. Chọn tên khác.' };
      return { ok: false, status: r.status || 400, error: msg };
    }
    const tok = r.data.access_token;
    const uid = r.data.user.id;
    const uIns = await req('/rest/v1/users', {
      method: 'POST',
      token: tok,
      prefer: 'return=representation',
      body: { user_id: uid, username: uname, role: 'restaurant' },
    });
    if (!uIns.ok) return { ok: false, status: 409, error: 'Tên đăng nhập này đã tồn tại.' };
    const rIns = await req('/rest/v1/restaurants', {
      method: 'POST',
      token: tok,
      prefer: 'return=representation',
      body: {
        user_id: uid,
        name: input.name,
        phone: input.phone,
        delivery_address: input.address,
      },
    });
    if (!rIns.ok || !Array.isArray(rIns.data) || !rIns.data[0]) {
      return { ok: false, status: 500, error: 'Lỗi tạo hồ sơ nhà hàng trên Supabase' };
    }
    const restRow = rIns.data[0];
    setToken(tok);
    return {
      ok: true,
      token: tok,
      user: {
        uid,
        username: uname,
        role: 'restaurant',
        restaurantId: restRow.restaurant_id,
        name: restRow.name,
        phone: restRow.phone,
        address: restRow.delivery_address,
        cloud: true,
      },
    };
  }

  async function pullInto(db, forceEmit = false) {
    const tok = getToken();
    if (!tok || !isEnabled() || db.isSandbox) return false;
    if (inFlight) {
      if (!forceEmit) return inFlight;
      try { await inFlight; } catch (e) {}
    }
    const run = (async () => {
    try {
      const [catRes, prodRes, restRes, ordRes, logRes] = await Promise.all([
        req('/rest/v1/categories?select=category_id,name&order=display_order.asc', { token: tok }),
        req('/rest/v1/products?select=product_id,category_id,sku,name,origin,wholesale_price,stock_grams,is_active&order=product_id.asc', { token: tok }),
        req('/rest/v1/restaurants?select=restaurant_id,name,phone,delivery_address', { token: tok }),
        req('/rest/v1/orders?select=order_id,order_code,restaurant_id,status,delivery_date,delivery_slot,delivery_address,note,payment_method,is_paid,total_vnd,truck_route,cancel_reason,canceled_by,idem_key,created_at,order_items(product_id,quantity_grams,unit_price_snapshot,line_total_vnd)&order=created_at.desc', { token: tok }),
        req('/rest/v1/inventory_logs?select=log_id,product_id,order_id,change_grams,after_grams,reason,actor,created_at&order=created_at.desc&limit=200', { token: tok }),
      ]);
      if (!prodRes.ok || !Array.isArray(prodRes.data)) return false;

      const catMap = {};
      (catRes.data || []).forEach((c) => { catMap[c.category_id] = c.name; });

      const prodByDbId = {};
      const products = prodRes.data
        .filter((p) => p.is_active !== false)
        .map((p, idx) => {
          const item = {
            id: 'p' + p.product_id,
            dbId: p.product_id,
            sku: p.sku,
            name: p.name,
            cat: catMap[p.category_id] || 'Khác',
            origin: p.origin || '',
            color: PALETTE[idx % PALETTE.length],
            price: Number(p.wholesale_price),
            stock: Number(p.stock_grams),
          };
          prodByDbId[p.product_id] = item;
          return item;
        });

      const restaurants = {};
      (restRes.data || []).forEach((r) => { restaurants[r.restaurant_id] = r.name; });

      const orderCodeByDbId = {};
      let maxSeq = 1000;
      const orders = (ordRes.data || []).map((o) => {
        orderCodeByDbId[o.order_id] = o.order_code;
        const m = String(o.order_code || '').match(/(\d+)$/);
        if (m) maxSeq = Math.max(maxSeq, parseInt(m[1], 10));
        return {
          id: o.order_code,
          dbId: o.order_id,
          restaurantId: o.restaurant_id,
          status: o.status,
          payment: o.payment_method,
          paid: !!o.is_paid,
          slot: String(o.delivery_slot || '05:00–06:00').replace(/\s*[–—-]\s*/, '–'),
          deliveryDate: o.delivery_date || FO.dateKey(new Date(o.created_at).getTime()),
          createdAt: o.created_at,
          truck: o.truck_route || null,
          cancelReason: o.cancel_reason || null,
          cancelledBy: o.canceled_by || null,
          items: (o.order_items || []).map((it) => ({
            productId: 'p' + it.product_id,
            dbProductId: it.product_id,
            name: (prodByDbId[it.product_id] && prodByDbId[it.product_id].name) || ('SP #' + it.product_id),
            grams: Number(it.quantity_grams),
            price: Number(it.unit_price_snapshot),
          })),
        };
      });

      const logs = (logRes.data || []).map((l) => ({
        at: l.created_at,
        productId: 'p' + l.product_id,
        name: (prodByDbId[l.product_id] && prodByDbId[l.product_id].name) || ('SP #' + l.product_id),
        change: Number(l.change_grams),
        after: Number(l.after_grams),
        reason: l.reason,
        orderId: l.order_id ? (orderCodeByDbId[l.order_id] || null) : null,
        by: l.actor || 'System',
      }));

      const nextSnap = {
        products,
        restaurants,
        orders,
        logs,
        categories: catRes.data || [],
      };
      const sig = JSON.stringify(nextSnap);
      db.cloudMode = true;
      if (sig !== lastSig || forceEmit) {
        lastSig = sig;
        db.state.products = products;
        db.state.restaurants = restaurants;
        db.state.orders = orders;
        db.state.logs = logs;
        db.state.categories = catRes.data || [];
        db.state.seq = maxSeq;
        db.save(false);
        db.emit();
      }
      return true;
    } catch (e) {
      return false;
    } finally {
      inFlight = null;
    }
    })();
    inFlight = run;
    return run;
  }

  return { isEnabled, getToken, setToken, req, signIn, signUp, pullInto, resetSig: () => { lastSig = ''; } };
})();

FO.createMainDb = function () {
  const KEY = 'freshorder_db_v3';
  const ch = 'BroadcastChannel' in window ? new BroadcastChannel('freshorder') : null;
  const db = {
    state: null,
    cloudMode: false,
    listeners: [],
    load() {
      try { this.state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { this.state = null; }
      if (!this.state || !this.state.products) { this.state = FO.SEED(); this.save(false); }
      if (!this.state.settings) this.state.settings = FO.SEED().settings;
      if (!this.state.logs) this.state.logs = [];
      this.state.orders.forEach((o) => { if (!o.slot) o.slot = '05:00–06:00'; if (!o.deliveryDate) o.deliveryDate = FO.dateKey(new Date(o.createdAt).getTime() + 86400000); });
    },
    save(broadcast = true) {
      localStorage.setItem(KEY, JSON.stringify(this.state));
      if (broadcast && ch) ch.postMessage({ type: 'changed', at: Date.now() });
    },
    commit() { this.save(true); this.emit(); },
    reset() { this.state = FO.SEED(); this.commit(); },
    on(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach((f) => f()); },
  };
  db.load();
  const remote = () => { db.load(); db.emit(); };
  if (ch) ch.onmessage = remote;
  else window.addEventListener('storage', (e) => e.key === KEY && remote());
  return db;
};

FO.createSandboxDb = function () {
  return { isSandbox: true, state: FO.SEED(), commit() {}, emit() {}, on() {} };
};

/* Mutex mô phỏng khoá dòng (row lock) của PostgreSQL */
FO.createLock = function () {
  let p = Promise.resolve();
  return (fn) => { const r = p.then(fn); p = r.catch(() => {}); return r; };
};
