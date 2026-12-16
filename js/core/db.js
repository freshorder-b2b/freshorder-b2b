/* =========================================================
   "Cơ sở dữ liệu" – localStorage + BroadcastChannel (realtime giữa các tab)
   ========================================================= */
FO.createMainDb = function () {
  const KEY = 'freshorder_db_v3';
  const ch = 'BroadcastChannel' in window ? new BroadcastChannel('freshorder') : null;
  const db = {
    state: null,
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
  return { state: FO.SEED(), commit() {}, emit() {}, on() {} };
};

/* Mutex mô phỏng khoá dòng (row lock) của PostgreSQL */
FO.createLock = function () {
  let p = Promise.resolve();
  return (fn) => { const r = p.then(fn); p = r.catch(() => {}); return r; };
};
