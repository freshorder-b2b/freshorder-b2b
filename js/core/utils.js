/* =========================================================
   FreshOrder – CORE: dữ liệu, hàm nghiệp vụ, "API" mô phỏng
   Toàn bộ logic nghiệp vụ là hàm thuần (pure function) để
   kiểm thử đơn vị (Unit test) và kiểm thử đột biến (Mutation).
   ========================================================= */
const FO = (window.FO = window.FO || {});

/* Bộ nhớ dự phòng: nếu trình duyệt chặn localStorage/sessionStorage thì dùng bộ nhớ tạm */
(function () {
  const mk = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
  for (const n of ['localStorage', 'sessionStorage']) {
    try { const st = window[n]; st.setItem('__fo', '1'); st.removeItem('__fo'); }
    catch (e) { try { Object.defineProperty(window, n, { value: mk(), configurable: true }); } catch (_) {} }
  }
})();

/* ---------- Tiện ích ---------- */
FO.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
FO.rand = (a, b) => a + Math.random() * (b - a);
FO.uuid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : 'k-' + Date.now() + '-' + Math.random().toString(16).slice(2));
FO.clone = (o) => JSON.parse(JSON.stringify(o));
FO.dateKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
FO.fmtDate = (key) => { const [y, m, d] = String(key).split('-'); return `${d}/${m}/${y}`; };
FO.fmtVND = (n) => Math.round(n).toLocaleString('vi-VN') + ' đ';
FO.fmtKg = (g) => (g / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + ' kg';
FO.fmtTime = (iso) =>
  new Date(iso).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
FO.esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
