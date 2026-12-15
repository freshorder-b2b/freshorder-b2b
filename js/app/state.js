/* =========================================================
   FreshOrder – APP STATE & UI HELPERS (Frontend Dev 1: Lý Minh Đạt)
   Ngữ cảnh FO.ui, phiên đăng nhập, thông báo, modal & cảnh đêm
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  FO.$ = $;
  FO.$$ = $$;

  let db = null, api = null, session = null;
  let cart = [];
  let skyH = 0;
  const prevStock = {};

  const look = (id) => {
    const p = db && db.state.products.find((x) => x.id === id);
    return [(p && p.color) || '#8a94a6', (p && p.origin) || 'Chưa rõ nơi trồng'];
  };
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vnd = (n) => Math.round(n).toLocaleString('vi-VN');
  const stockClass = (p) => (p.stock <= 0 ? 'out' : p.stock < 20000 ? 'low' : '');
  const stockHtml = (p) => {
    const pct = Math.max(0, Math.min(100, (p.stock / 200000) * 100));
    return p.stock <= 0
      ? `Hết hàng<div class="meter"><i style="width:100%"></i></div>`
      : `Còn <b>${FO.fmtKg(p.stock)}</b><div class="meter"><i style="width:${pct}%"></i></div>`;
  };
  FO.look = look;

  FO.toast = function (msg, type = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 3400);
  };

  FO.alert = function (level, title, text) {
    db.state.alerts.unshift({ level, title, text, at: Date.now() });
    db.state.alerts = db.state.alerts.slice(0, 40);
    db.commit();
  };

  FO.renderAlerts = function () {
    const list = db.state.alerts;
    const unread = list.filter((a) => a.at > (+sessionStorage.getItem('fo_seen') || 0)).length;
    $('#bell-count').textContent = unread;
    $('#bell-count').classList.toggle('hidden', !unread);
    $('#discord-list').innerHTML = list.length
      ? list
          .map(
            (a) => `<div class="dmsg"><div class="av">FO</div><div>
          <div class="who"><span class="when">${new Date(a.at).toLocaleTimeString('vi-VN')}</span></div>
          <div class="embed ${a.level}"><b>${FO.esc(a.title)}</b>${FO.esc(a.text)}</div>
        </div></div>`
          )
          .join('')
      : '<div class="muted small">Chưa có thông báo nào.</div>';
  };

  FO.modal = function (html, onMount) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-bg"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    const bg = $('.modal-bg', root);
    bg.addEventListener('click', (e) => { if (e.target === bg && !bg.dataset.lock) FO.closeModal(); });
    onMount && onMount($('.modal', root));
  };
  FO.closeModal = () => ($('#modal-root').innerHTML = '');

  function setSky(h) {
    if (h === skyH) return;
    skyH = h;
    const el = $('#sky');
    el.style.height = h + 'px';
    el.innerHTML = FO.sceneSvg(h, { truck: h >= 500, compact: h < 500 });
  }

  const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  function nightInfo() {
    const st = db.state.settings;
    const d = new Date();
    const mins = d.getHours() * 60 + d.getMinutes();
    const o = toMin(st.open), c = toMin(st.close);
    const len = (c - o + 1440) % 1440 || 1440;
    const passed = (mins - o + 1440) % 1440;
    const open = passed < len;
    const left = len - passed;
    const until = (o - mins + 1440) % 1440;
    const hm = (m) => (Math.floor(m / 60) ? `${Math.floor(m / 60)} giờ ` : '') + `${m % 60} phút`;
    return {
      open, pct: open ? passed / len : 0, st,
      clock: d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      text: open
        ? `Còn <b>${hm(left)}</b> để chốt đơn. Xe xuất kho lúc ${st.depart}, giao trước ${st.deliver}.`
        : `Ca đặt hàng mở lúc <b>${st.open}</b> (sau ${hm(until)}). Bạn vẫn có thể đặt trước cho ca tới.`,
    };
  }

  function setSession(u) {
    session = u;
    if (u) sessionStorage.setItem('fo_session', JSON.stringify(u));
    else sessionStorage.removeItem('fo_session');
    cart = u ? JSON.parse(sessionStorage.getItem('fo_cart_' + u.username) || '[]') : [];
  }
  function saveCart() {
    if (session) sessionStorage.setItem('fo_cart_' + session.username, JSON.stringify(cart));
  }
  function cartLines() {
    return cart
      .map((c) => {
        const p = db.state.products.find((x) => x.id === c.productId);
        return p ? { ...c, p, total: FO.core.lineTotal(c.grams, p.price) } : null;
      })
      .filter(Boolean);
  }

  FO.session = () => session;
  FO.db = () => db;
  FO.api = () => api;

  FO.ui = {
    $, $$, look, vnd, reduced, stockClass, stockHtml, setSky, nightInfo, prevStock,
    initServices: (newDb, newApi) => { db = newDb; api = newApi; },
    setSession,
    getCart: () => cart,
    setCart: (next) => { cart = next; saveCart(); },
    saveCart,
    cartLines,
    route: () => (location.hash || '').replace('#', '') || (session && session.role === 'admin' ? 'admin' : 'shop'),
    resetAllFilters: () => {
      if (FO.resetShopFilters) FO.resetShopFilters();
      if (FO.resetAdminFilters) FO.resetAdminFilters();
    },
  };
})();
